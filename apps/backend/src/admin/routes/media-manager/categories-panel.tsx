import {
  Photo,
  Plus,
  PencilSquare,
  Trash,
  Spinner,
  XMark,
  DotsSix,
} from "@medusajs/icons";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  Badge,
  Button,
  Container,
  FocusModal,
  Heading,
  IconButton,
  Input,
  Label,
  Prompt,
  Select,
  Switch,
  Table,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type CSSProperties } from "react";
import { sdk } from "../../lib/sdk";

type ProductRef = { id: string; title: string; thumbnail: string | null };

type Category = {
  id: string;
  name: string;
  handle: string;
  description: string | null;
  is_active: boolean;
  is_internal: boolean;
  rank: number;
  parent_category_id: string | null;
  metadata: Record<string, unknown> | null;
};

type CategoriesResponse = { product_categories: Category[]; count: number };

type CategoryForm = {
  name: string;
  handle: string;
  description: string;
  image_url: string;
  is_active: boolean;
  is_internal: boolean;
  rank: number;
  parent_category_id: string;
};

const EMPTY_FORM: CategoryForm = {
  name: "",
  handle: "",
  description: "",
  image_url: "",
  is_active: true,
  is_internal: false,
  rank: 0,
  parent_category_id: "",
};

const NO_PARENT = "__none";

const thumbOf = (metadata: Record<string, unknown> | null): string =>
  metadata && typeof metadata.thumbnail === "string" ? metadata.thumbnail : "";

// Order categories into a parent→child tree, each row tagged with its depth so
// the flat table can indent it (mirrors the native nested category list).
function toTree(categories: Category[]): { cat: Category; depth: number }[] {
  const byParent = new Map<string | null, Category[]>();
  const ids = new Set(categories.map((c) => c.id));
  for (const c of categories) {
    // Treat a parent that isn't in the list as a root (defensive).
    const parent =
      c.parent_category_id && ids.has(c.parent_category_id)
        ? c.parent_category_id
        : null;
    const arr = byParent.get(parent) ?? [];
    arr.push(c);
    byParent.set(parent, arr);
  }
  const sortFn = (a: Category, b: Category) =>
    a.rank - b.rank || a.name.localeCompare(b.name);
  const out: { cat: Category; depth: number }[] = [];
  const walk = (parent: string | null, depth: number) => {
    const children = (byParent.get(parent) ?? []).sort(sortFn);
    for (const cat of children) {
      out.push({ cat, depth });
      walk(cat.id, depth + 1);
    }
  };
  walk(null, 0);
  return out;
}

// Collect a category's descendant ids so it can't be set as its own parent.
function descendantIds(all: Category[], rootId: string): Set<string> {
  const byParent = new Map<string | null, Category[]>();
  for (const c of all) {
    const arr = byParent.get(c.parent_category_id) ?? [];
    arr.push(c);
    byParent.set(c.parent_category_id, arr);
  }
  const out = new Set<string>();
  const walk = (id: string) => {
    for (const child of byParent.get(id) ?? []) {
      out.add(child.id);
      walk(child.id);
    }
  };
  walk(rootId);
  return out;
}

// One draggable table row (dnd-kit sortable). The grip cell carries the drag
// listeners; the rest of the row stays clickable.
const SortableCategoryRow = ({
  cat,
  depth,
  onEdit,
  onDelete,
}: {
  cat: Category;
  depth: number;
  onEdit: (c: Category) => void;
  onDelete: (id: string) => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: cat.id });
  const style: CSSProperties = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  const thumb = thumbOf(cat.metadata);

  return (
    <Table.Row ref={setNodeRef} style={style}>
      <Table.Cell>
        <button
          type="button"
          className="flex cursor-grab items-center text-ui-fg-muted active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <DotsSix />
        </button>
      </Table.Cell>
      <Table.Cell>
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt={cat.name}
            className="h-10 w-10 rounded-md object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ui-bg-subtle">
            <Photo className="text-ui-fg-muted" />
          </div>
        )}
      </Table.Cell>
      <Table.Cell>
        <span
          className="font-medium text-ui-fg-base"
          style={{ paddingLeft: depth * 20 }}
        >
          {depth > 0 && <span className="text-ui-fg-muted">↳ </span>}
          {cat.name}
        </span>
      </Table.Cell>
      <Table.Cell>
        <span className="text-ui-fg-subtle text-xs">/{cat.handle}</span>
      </Table.Cell>
      <Table.Cell>
        <div className="flex items-center gap-1.5">
          <Badge color={cat.is_active ? "green" : "grey"} size="2xsmall">
            {cat.is_active ? "Active" : "Inactive"}
          </Badge>
          {cat.is_internal && (
            <Badge color="orange" size="2xsmall">
              Internal
            </Badge>
          )}
        </div>
      </Table.Cell>
      <Table.Cell>
        <div className="flex items-center justify-end gap-1">
          <IconButton
            size="small"
            variant="transparent"
            onClick={() => onEdit(cat)}
          >
            <PencilSquare />
          </IconButton>
          <IconButton
            size="small"
            variant="transparent"
            onClick={() => onDelete(cat.id)}
          >
            <Trash />
          </IconButton>
        </div>
      </Table.Cell>
    </Table.Row>
  );
};

const CategoriesPanel = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Products assigned to the category being edited (diffed on save).
  const [selectedProducts, setSelectedProducts] = useState<ProductRef[]>([]);
  const [initialProductIds, setInitialProductIds] = useState<Set<string>>(
    new Set()
  );
  const [productSearch, setProductSearch] = useState("");

  const { data, isLoading } = useQuery<CategoriesResponse>({
    queryKey: ["admin-categories-clone"],
    queryFn: () =>
      sdk.client.fetch("/admin/product-categories", {
        query: {
          fields:
            "id,name,handle,description,is_active,is_internal,rank,parent_category_id,metadata",
          limit: 500,
        },
      }),
  });

  const categories = data?.product_categories ?? [];
  const tree = toTree(categories);
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-categories-clone"] });

  // Siblings (same parent) sorted the same way the tree renders them — drives
  // the up/down reorder buttons and their disabled state.
  const siblingsByParent = new Map<string | null, Category[]>();
  for (const c of categories) {
    const key = c.parent_category_id ?? null;
    const arr = siblingsByParent.get(key) ?? [];
    arr.push(c);
    siblingsByParent.set(key, arr);
  }
  for (const arr of siblingsByParent.values()) {
    arr.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  }

  // Product search for the "add products" box (min 2 chars).
  const { data: searchData, isFetching: searching } = useQuery<{
    products: ProductRef[];
  }>({
    queryKey: ["admin-product-search", productSearch],
    queryFn: () =>
      sdk.client.fetch("/admin/products", {
        query: { q: productSearch, limit: 8, fields: "id,title,thumbnail" },
      }),
    enabled: open && productSearch.trim().length >= 2,
  });
  const searchResults = (searchData?.products ?? []).filter(
    (p) => !selectedProducts.some((s) => s.id === p.id)
  );

  const save = useMutation({
    mutationFn: async (payload: CategoryForm) => {
      const metadata = {
        ...(editing?.metadata ?? {}),
        thumbnail: payload.image_url || null,
      };
      const base = {
        name: payload.name,
        handle: payload.handle.trim() || undefined,
        description: payload.description || undefined,
        is_active: payload.is_active,
        is_internal: payload.is_internal,
        parent_category_id: payload.parent_category_id || null,
        metadata,
      };

      let categoryId = editing?.id;
      if (editing) {
        await sdk.admin.productCategory.update(editing.id, {
          ...base,
          rank: Number(payload.rank) || 0,
        });
      } else {
        const res = await sdk.admin.productCategory.create(base);
        categoryId = res.product_category.id;
      }

      // Sync product assignments (diff current selection vs. initial).
      const current = selectedProducts.map((p) => p.id);
      const add = current.filter((id) => !initialProductIds.has(id));
      const remove = [...initialProductIds].filter(
        (id) => !current.includes(id)
      );
      if (categoryId && (add.length || remove.length)) {
        await sdk.client.fetch(
          `/admin/product-categories/${categoryId}/products`,
          { method: "POST", body: { add, remove } }
        );
      }
    },
    onSuccess: () => {
      invalidate();
      toast.success(editing ? "Đã cập nhật danh mục" : "Đã tạo danh mục");
      setOpen(false);
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể lưu danh mục"),
  });

  const remove = useMutation({
    mutationFn: (id: string) => sdk.admin.productCategory.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success("Đã xoá danh mục");
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể xoá danh mục"),
    onSettled: () => setDeletingId(null),
  });

  // Drag-and-drop reorder among siblings (mirrors native "Organize Ranking").
  // Takes the new sibling order; writes sequential ranks for changed rows.
  // Optimistically patches the cache so the dragged row doesn't snap back.
  const reorder = useMutation({
    mutationFn: async (ordered: Category[]) => {
      await Promise.all(
        ordered
          .map((s, i) =>
            s.rank === i
              ? null
              : sdk.admin.productCategory.update(s.id, { rank: i })
          )
          .filter(Boolean) as Promise<unknown>[]
      );
    },
    onMutate: async (ordered: Category[]) => {
      await queryClient.cancelQueries({ queryKey: ["admin-categories-clone"] });
      const prev = queryClient.getQueryData<CategoriesResponse>([
        "admin-categories-clone",
      ]);
      const rankMap = new Map(ordered.map((s, i) => [s.id, i]));
      queryClient.setQueryData<CategoriesResponse>(
        ["admin-categories-clone"],
        (old) =>
          old
            ? {
                ...old,
                product_categories: old.product_categories.map((c) =>
                  rankMap.has(c.id) ? { ...c, rank: rankMap.get(c.id)! } : c
                ),
              }
            : old
      );
      return { prev };
    },
    onError: (e: unknown, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(["admin-categories-clone"], ctx.prev);
      }
      toast.error(e instanceof Error ? e.message : "Không thể sắp xếp");
    },
    onSettled: () => invalidate(),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }
    const activeCat = categories.find((c) => c.id === active.id);
    const overCat = categories.find((c) => c.id === over.id);
    if (!activeCat || !overCat) {
      return;
    }
    const parentA = activeCat.parent_category_id ?? null;
    const parentB = overCat.parent_category_id ?? null;
    if (parentA !== parentB) {
      toast.error("Chỉ có thể sắp xếp trong cùng một cấp danh mục");
      return;
    }
    const siblings = siblingsByParent.get(parentA) ?? [];
    const oldIndex = siblings.findIndex((s) => s.id === active.id);
    const newIndex = siblings.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) {
      return;
    }
    reorder.mutate(arrayMove(siblings, oldIndex, newIndex));
  };

  const resetProducts = () => {
    setSelectedProducts([]);
    setInitialProductIds(new Set());
    setProductSearch("");
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    resetProducts();
    setOpen(true);
  };

  const openEdit = async (c: Category) => {
    setEditing(c);
    setForm({
      name: c.name,
      handle: c.handle ?? "",
      description: c.description ?? "",
      image_url: thumbOf(c.metadata),
      is_active: c.is_active,
      is_internal: c.is_internal,
      rank: c.rank ?? 0,
      parent_category_id: c.parent_category_id ?? "",
    });
    resetProducts();
    setOpen(true);
    // Load the category's current products for the assignment section.
    try {
      const res = await sdk.client.fetch<{
        product_category: { products?: ProductRef[] };
      }>(`/admin/product-categories/${c.id}`, {
        query: { fields: "products.id,products.title,products.thumbnail" },
      });
      const prods = res.product_category?.products ?? [];
      setSelectedProducts(prods);
      setInitialProductIds(new Set(prods.map((p) => p.id)));
    } catch {
      // non-fatal — category can still be edited without its product list
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const res = await sdk.admin.upload.create({ files: [file] });
      const raw = res.files?.[0]?.url;
      if (!raw) {
        throw new Error("Upload không trả về URL");
      }
      const parsed = new URL(raw, window.location.origin);
      setForm((f) => ({
        ...f,
        image_url: `${window.location.origin}${parsed.pathname}${parsed.search}`,
      }));
      toast.success("Đã tải ảnh lên");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tải ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  // Parent options exclude the edited category and its descendants.
  const forbidden = editing
    ? new Set([editing.id, ...descendantIds(categories, editing.id)])
    : new Set<string>();
  const parentOptions = categories.filter((c) => !forbidden.has(c.id));
  const nameOf = (id: string | null) =>
    id ? categories.find((c) => c.id === id)?.name ?? "—" : "—";

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Danh mục (clone)</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Quản lý danh mục đầy đủ (phân cấp, sản phẩm, hiển thị) kèm ảnh bìa.
          </Text>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus /> Thêm danh mục
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="animate-spin" />
        </div>
      ) : categories.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <Text className="text-ui-fg-subtle">Chưa có danh mục nào.</Text>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell />
                <Table.HeaderCell>Ảnh</Table.HeaderCell>
                <Table.HeaderCell>Tên</Table.HeaderCell>
                <Table.HeaderCell>Handle</Table.HeaderCell>
                <Table.HeaderCell>Trạng thái</Table.HeaderCell>
                <Table.HeaderCell />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              <SortableContext
                items={tree.map((t) => t.cat.id)}
                strategy={verticalListSortingStrategy}
              >
                {tree.map(({ cat: c, depth }) => (
                  <SortableCategoryRow
                    key={c.id}
                    cat={c}
                    depth={depth}
                    onEdit={openEdit}
                    onDelete={setDeletingId}
                  />
                ))}
              </SortableContext>
            </Table.Body>
          </Table>
        </DndContext>
      )}

      {/* Create / edit modal */}
      <FocusModal open={open} onOpenChange={setOpen}>
        <FocusModal.Content>
          <FocusModal.Header>
            <Button
              variant="primary"
              disabled={!form.name || save.isPending || uploading}
              onClick={() => save.mutate(form)}
            >
              {save.isPending ? "Đang lưu…" : "Lưu"}
            </Button>
          </FocusModal.Header>
          <FocusModal.Body className="flex flex-col items-center overflow-y-auto py-8">
            <div className="flex w-full max-w-lg flex-col gap-4">
              <Heading level="h2">
                {editing ? "Sửa danh mục" : "Thêm danh mục"}
              </Heading>

              {/* Image */}
              <div className="flex flex-col gap-2">
                <Label size="small">Ảnh bìa</Label>
                {form.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.image_url}
                    alt="Xem trước"
                    className="h-40 w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-40 w-full items-center justify-center rounded-lg bg-ui-bg-subtle">
                    <Photo className="text-ui-fg-muted" />
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleUpload(file);
                    }
                  }}
                />
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                  >
                    {uploading ? "Đang tải…" : "Tải ảnh lên"}
                  </Button>
                  {form.image_url && (
                    <Button
                      variant="transparent"
                      onClick={() => setForm({ ...form, image_url: "" })}
                    >
                      Xoá ảnh
                    </Button>
                  )}
                </div>
              </div>

              {/* Title + Handle */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label size="small">Tên danh mục *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Áo thun"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label size="small">Handle (tuỳ chọn)</Label>
                  <Input
                    value={form.handle}
                    onChange={(e) =>
                      setForm({ ...form, handle: e.target.value })
                    }
                    placeholder="ao-thun"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label size="small">Mô tả</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              {/* Parent + Rank */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label size="small">Danh mục cha</Label>
                  <Select
                    value={form.parent_category_id || NO_PARENT}
                    onValueChange={(v) =>
                      setForm({
                        ...form,
                        parent_category_id: v === NO_PARENT ? "" : v,
                      })
                    }
                  >
                    <Select.Trigger>
                      <Select.Value placeholder="Không có (gốc)" />
                    </Select.Trigger>
                    <Select.Content>
                      <Select.Item value={NO_PARENT}>
                        Không có (danh mục gốc)
                      </Select.Item>
                      {parentOptions.map((c) => (
                        <Select.Item key={c.id} value={c.id}>
                          {c.name}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label size="small">Thứ tự (rank)</Label>
                  <Input
                    type="number"
                    value={form.rank}
                    onChange={(e) =>
                      setForm({ ...form, rank: Number(e.target.value) })
                    }
                  />
                </div>
              </div>

              {/* Visibility + Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label size="small">Hiển thị (Visibility)</Label>
                  <Select
                    value={form.is_internal ? "internal" : "public"}
                    onValueChange={(v) =>
                      setForm({ ...form, is_internal: v === "internal" })
                    }
                  >
                    <Select.Trigger>
                      <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                      <Select.Item value="public">Công khai</Select.Item>
                      <Select.Item value="internal">Nội bộ</Select.Item>
                    </Select.Content>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label size="small">Trạng thái (Status)</Label>
                  <div className="flex h-8 items-center gap-2">
                    <Switch
                      checked={form.is_active}
                      onCheckedChange={(v) =>
                        setForm({ ...form, is_active: v })
                      }
                    />
                    <Text size="small">
                      {form.is_active ? "Active" : "Inactive"}
                    </Text>
                  </div>
                </div>
              </div>

              {/* Products in category */}
              <div className="flex flex-col gap-2 border-t border-ui-border-base pt-4">
                <Label size="small">
                  Sản phẩm trong danh mục ({selectedProducts.length})
                </Label>
                <div className="flex flex-col gap-1.5">
                  {selectedProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-2 rounded-md border border-ui-border-base px-2 py-1.5"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.thumbnail ?? ""}
                        alt=""
                        className="h-8 w-8 rounded object-cover bg-ui-bg-subtle"
                      />
                      <span className="flex-1 truncate text-sm">{p.title}</span>
                      <IconButton
                        size="small"
                        variant="transparent"
                        onClick={() =>
                          setSelectedProducts((prev) =>
                            prev.filter((x) => x.id !== p.id)
                          )
                        }
                      >
                        <XMark />
                      </IconButton>
                    </div>
                  ))}
                </div>
                <Input
                  placeholder="Tìm sản phẩm để thêm…"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
                {productSearch.trim().length >= 2 && (
                  <div className="flex flex-col gap-1 rounded-md border border-ui-border-base p-1">
                    {searching ? (
                      <Text size="small" className="px-2 py-1 text-ui-fg-subtle">
                        Đang tìm…
                      </Text>
                    ) : searchResults.length === 0 ? (
                      <Text size="small" className="px-2 py-1 text-ui-fg-subtle">
                        Không có sản phẩm phù hợp.
                      </Text>
                    ) : (
                      searchResults.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className="flex items-center gap-2 rounded px-2 py-1 text-left hover:bg-ui-bg-base-hover"
                          onClick={() => {
                            setSelectedProducts((prev) => [...prev, p]);
                            setProductSearch("");
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.thumbnail ?? ""}
                            alt=""
                            className="h-7 w-7 rounded object-cover bg-ui-bg-subtle"
                          />
                          <span className="flex-1 truncate text-sm">
                            {p.title}
                          </span>
                          <Plus className="text-ui-fg-muted" />
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </FocusModal.Body>
        </FocusModal.Content>
      </FocusModal>

      {/* Delete confirmation */}
      <Prompt open={!!deletingId} onOpenChange={(v) => !v && setDeletingId(null)}>
        <Prompt.Content>
          <Prompt.Header>
            <Prompt.Title>Xoá danh mục</Prompt.Title>
            <Prompt.Description>
              Danh mục sẽ bị xoá. Danh mục con (nếu có) sẽ trở thành gốc. Bạn chắc
              chắn?
            </Prompt.Description>
          </Prompt.Header>
          <Prompt.Footer>
            <Prompt.Cancel>Huỷ</Prompt.Cancel>
            <Prompt.Action onClick={() => deletingId && remove.mutate(deletingId)}>
              Xoá
            </Prompt.Action>
          </Prompt.Footer>
        </Prompt.Content>
      </Prompt>
    </Container>
  );
};

export default CategoriesPanel;
