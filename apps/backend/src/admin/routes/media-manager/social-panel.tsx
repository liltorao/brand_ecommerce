import { Photo, Plus, PencilSquare, Trash, Spinner, XMark } from "@medusajs/icons";
import {
  Badge,
  Button,
  Checkbox,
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
import { useRef, useState } from "react";
import { uploadAdminImage } from "../../lib/media";
import { sdk } from "../../lib/sdk";

// Customer outfit posts shown as a moving strip on the storefront home page.
// An operator picks a post a customer made on social media, asks for their
// agreement, then adds it here: photo, link back to the post, the account
// name and the products worn.

type Platform = "instagram" | "tiktok" | "facebook";

const PLATFORM_LABEL: Record<Platform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
};

// A post can tag at most this many products (matches the API validator).
const MAX_PRODUCTS = 4;

type SocialPost = {
  id: string;
  image_url: string;
  platform: Platform;
  post_url: string | null;
  author_handle: string | null;
  caption: string | null;
  product_handles: string[] | null;
  permission_confirmed: boolean;
  rank: number;
  is_active: boolean;
};

type PostsResponse = { posts: SocialPost[]; count: number };

type PostForm = {
  image_url: string;
  platform: Platform;
  post_url: string;
  author_handle: string;
  caption: string;
  product_handles: string[];
  permission_confirmed: boolean;
  rank: number;
  is_active: boolean;
};

const EMPTY_FORM: PostForm = {
  image_url: "",
  platform: "instagram",
  post_url: "",
  author_handle: "",
  caption: "",
  product_handles: [],
  permission_confirmed: false,
  rank: 0,
  is_active: true,
};

const QUERY_KEY = ["admin-social-posts"];

const SocialPanel = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SocialPost | null>(null);
  const [form, setForm] = useState<PostForm>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery<PostsResponse>({
    queryKey: QUERY_KEY,
    queryFn: () => sdk.client.fetch("/admin/social-posts"),
  });

  // Product lookup for tagging: searched by name as the operator types.
  const search = productSearch.trim();
  const { data: found, isFetching: searching } = useQuery({
    queryKey: ["admin-social-product-search", search],
    queryFn: () =>
      sdk.admin.product.list({
        q: search,
        limit: 6,
        fields: "id,title,handle",
      }),
    enabled: open && search.length >= 2,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });

  const save = useMutation({
    mutationFn: (payload: PostForm) => {
      const shared = {
        image_url: payload.image_url,
        platform: payload.platform,
        post_url: payload.post_url.trim() || null,
        author_handle: payload.author_handle.trim() || null,
        caption: payload.caption.trim() || null,
        product_handles: payload.product_handles,
        rank: Number(payload.rank) || 0,
        is_active: payload.is_active,
      };
      return editing
        ? sdk.client.fetch(`/admin/social-posts/${editing.id}`, {
            method: "POST",
            body: shared,
          })
        : sdk.client.fetch("/admin/social-posts", {
            method: "POST",
            body: {
              ...shared,
              permission_confirmed: payload.permission_confirmed,
            },
          });
    },
    onSuccess: () => {
      invalidate();
      toast.success(editing ? "Đã cập nhật bài đăng" : "Đã thêm bài đăng");
      setOpen(false);
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể lưu bài đăng"),
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      sdk.client.fetch(`/admin/social-posts/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      invalidate();
      toast.success("Đã xoá bài đăng");
    },
    onError: () => toast.error("Không thể xoá bài đăng"),
    onSettled: () => setDeletingId(null),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setProductSearch("");
    setOpen(true);
  };

  const openEdit = (post: SocialPost) => {
    setEditing(post);
    setForm({
      image_url: post.image_url,
      platform: post.platform,
      post_url: post.post_url ?? "",
      author_handle: post.author_handle ?? "",
      caption: post.caption ?? "",
      product_handles: post.product_handles ?? [],
      permission_confirmed: post.permission_confirmed,
      rank: post.rank,
      is_active: post.is_active,
    });
    setProductSearch("");
    setOpen(true);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadAdminImage(file);
      setForm((f) => ({ ...f, image_url: url }));
      toast.success("Đã tải ảnh lên");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tải ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  const addProduct = (handle: string) => {
    setForm((f) =>
      f.product_handles.includes(handle) ||
      f.product_handles.length >= MAX_PRODUCTS
        ? f
        : { ...f, product_handles: [...f.product_handles, handle] }
    );
    setProductSearch("");
  };

  const removeProduct = (handle: string) =>
    setForm((f) => ({
      ...f,
      product_handles: f.product_handles.filter((h) => h !== handle),
    }));

  const posts = data?.posts ?? [];
  // Bundled sample photos are storefront paths (/social/…); the admin runs on
  // the backend origin and can only preview uploaded (absolute) URLs.
  const previewable = (url: string) => /^https?:\/\//.test(url);
  const postUrlValid =
    !form.post_url.trim() || /^https:\/\//.test(form.post_url.trim());
  const canSave =
    !!form.image_url &&
    postUrlValid &&
    (!!editing || form.permission_confirmed) &&
    !uploading &&
    !save.isPending;

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Outfit từ mạng xã hội</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Ảnh khách mặc đồ của thương hiệu đăng trên mạng xã hội, chạy thành
            một dải ở trang chủ (dưới khối câu chuyện thương hiệu). Tiêu đề của
            mục chỉnh ở "Nội dung cửa hàng".
          </Text>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus /> Thêm bài đăng
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="animate-spin" />
        </div>
      ) : posts.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <Text className="text-ui-fg-subtle">
            Chưa có bài đăng nào. Mục này chưa hiển thị trên trang chủ.
          </Text>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Ảnh</Table.HeaderCell>
              <Table.HeaderCell>Tài khoản</Table.HeaderCell>
              <Table.HeaderCell>Sản phẩm</Table.HeaderCell>
              <Table.HeaderCell>Thứ tự</Table.HeaderCell>
              <Table.HeaderCell>Trạng thái</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {posts.map((p) => (
              <Table.Row key={p.id}>
                <Table.Cell>
                  {previewable(p.image_url) ? (
                    <img
                      src={p.image_url}
                      alt=""
                      className="h-14 w-11 rounded-md object-cover"
                    />
                  ) : (
                    <span className="text-ui-fg-subtle text-xs">
                      {p.image_url}
                    </span>
                  )}
                </Table.Cell>
                <Table.Cell>
                  <div className="flex flex-col">
                    <span className="font-medium text-ui-fg-base">
                      {p.author_handle ? `@${p.author_handle}` : "—"}
                    </span>
                    <span className="text-ui-fg-subtle text-xs">
                      {PLATFORM_LABEL[p.platform]}
                    </span>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <span className="text-ui-fg-subtle text-xs">
                    {(p.product_handles ?? []).join(", ") || "—"}
                  </span>
                </Table.Cell>
                <Table.Cell>{p.rank}</Table.Cell>
                <Table.Cell>
                  <Badge color={p.is_active ? "green" : "grey"} size="2xsmall">
                    {p.is_active ? "Đang hiện" : "Ẩn"}
                  </Badge>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex items-center justify-end gap-2">
                    <IconButton
                      size="small"
                      variant="transparent"
                      onClick={() => openEdit(p)}
                    >
                      <PencilSquare />
                    </IconButton>
                    <IconButton
                      size="small"
                      variant="transparent"
                      onClick={() => setDeletingId(p.id)}
                    >
                      <Trash />
                    </IconButton>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      {/* Create / edit modal */}
      <FocusModal open={open} onOpenChange={setOpen}>
        <FocusModal.Content>
          <FocusModal.Header>
            <Button
              variant="primary"
              disabled={!canSave}
              onClick={() => save.mutate(form)}
            >
              {save.isPending ? "Đang lưu…" : "Lưu"}
            </Button>
          </FocusModal.Header>
          <FocusModal.Body className="flex flex-col items-center overflow-y-auto py-8">
            <div className="flex w-full max-w-lg flex-col gap-4">
              <Heading level="h2">
                {editing ? "Sửa bài đăng" : "Thêm bài đăng"}
              </Heading>

              {/* Photo */}
              <div className="flex flex-col gap-2">
                <Label>Ảnh outfit *</Label>
                {previewable(form.image_url) ? (
                  <img
                    src={form.image_url}
                    alt="Xem trước"
                    className="h-64 w-52 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-64 w-52 items-center justify-center rounded-lg bg-ui-bg-subtle px-3 text-center">
                    {form.image_url ? (
                      <Text size="small" className="text-ui-fg-subtle">
                        {form.image_url}
                      </Text>
                    ) : (
                      <Photo className="text-ui-fg-muted" />
                    )}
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
                      void handleUpload(file);
                    }
                    e.target.value = "";
                  }}
                />
                <div>
                  <Button
                    variant="secondary"
                    size="small"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                  >
                    {uploading ? "Đang tải…" : "Tải ảnh lên"}
                  </Button>
                </div>
                <Text size="small" className="text-ui-fg-subtle">
                  Ảnh dọc (tỉ lệ 4:5) hiển thị đẹp nhất. Lưu ảnh từ bài đăng
                  của khách sau khi họ đồng ý, rồi tải lên đây.
                </Text>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Mạng xã hội">
                  <Select
                    value={form.platform}
                    onValueChange={(v) =>
                      setForm({ ...form, platform: v as Platform })
                    }
                  >
                    <Select.Trigger>
                      <Select.Value />
                    </Select.Trigger>
                    <Select.Content>
                      {(Object.keys(PLATFORM_LABEL) as Platform[]).map((p) => (
                        <Select.Item key={p} value={p}>
                          {PLATFORM_LABEL[p]}
                        </Select.Item>
                      ))}
                    </Select.Content>
                  </Select>
                </Field>
                <Field label="Tên tài khoản">
                  <Input
                    value={form.author_handle}
                    maxLength={60}
                    onChange={(e) =>
                      setForm({ ...form, author_handle: e.target.value })
                    }
                    placeholder="@tentaikhoan"
                  />
                </Field>
              </div>

              <Field label="Link bài đăng gốc">
                <Input
                  value={form.post_url}
                  maxLength={500}
                  onChange={(e) => setForm({ ...form, post_url: e.target.value })}
                  placeholder="https://www.instagram.com/p/…"
                />
                {!postUrlValid && (
                  <Text size="small" className="text-ui-fg-error">
                    Link phải bắt đầu bằng https://
                  </Text>
                )}
              </Field>

              <Field label="Mô tả ngắn (dùng làm mô tả ảnh)">
                <Textarea
                  value={form.caption}
                  maxLength={200}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                  placeholder="Áo len đỏ phối quần jeans ống rộng"
                />
              </Field>

              {/* Products worn */}
              <Field label={`Sản phẩm trong outfit (tối đa ${MAX_PRODUCTS})`}>
                {form.product_handles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.product_handles.map((handle) => (
                      <span
                        key={handle}
                        className="flex items-center gap-1 rounded-md bg-ui-bg-subtle px-2 py-1 text-xs"
                      >
                        {handle}
                        <button
                          type="button"
                          aria-label={`Bỏ ${handle}`}
                          onClick={() => removeProduct(handle)}
                        >
                          <XMark />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                {form.product_handles.length < MAX_PRODUCTS && (
                  <Input
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Gõ tên sản phẩm để tìm…"
                  />
                )}
                {search.length >= 2 && (
                  <div className="flex flex-col rounded-md border border-ui-border-base">
                    {searching && !found ? (
                      <Text size="small" className="text-ui-fg-subtle px-3 py-2">
                        Đang tìm…
                      </Text>
                    ) : (found?.products ?? []).length === 0 ? (
                      <Text size="small" className="text-ui-fg-subtle px-3 py-2">
                        Không tìm thấy sản phẩm.
                      </Text>
                    ) : (
                      (found?.products ?? []).map((product) => (
                        <button
                          key={product.id}
                          type="button"
                          className="px-3 py-2 text-left text-sm hover:bg-ui-bg-subtle-hover"
                          onClick={() => addProduct(product.handle)}
                        >
                          {product.title}
                          <span className="text-ui-fg-subtle ml-2 text-xs">
                            {product.handle}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </Field>

              <div className="grid grid-cols-2 items-end gap-4">
                <Field label="Thứ tự hiển thị">
                  <Input
                    type="number"
                    value={form.rank}
                    onChange={(e) =>
                      setForm({ ...form, rank: Number(e.target.value) })
                    }
                  />
                </Field>
                <div className="flex items-center gap-2 pb-2">
                  <Switch
                    checked={form.is_active}
                    onCheckedChange={(v) => setForm({ ...form, is_active: v })}
                  />
                  <Label>Hiện trên trang chủ</Label>
                </div>
              </div>

              {/* Consent — asked once, when the post is added. */}
              {!editing && (
                <div className="flex items-start gap-2 rounded-md bg-ui-bg-subtle p-3">
                  <Checkbox
                    id="social-permission"
                    checked={form.permission_confirmed}
                    onCheckedChange={(v) =>
                      setForm({ ...form, permission_confirmed: v === true })
                    }
                  />
                  <Label htmlFor="social-permission" size="small">
                    Chủ bài đăng đã đồng ý cho cửa hàng dùng ảnh này trên
                    website. (Bắt buộc — ảnh của khách chỉ được đăng khi họ
                    cho phép.)
                  </Label>
                </div>
              )}
            </div>
          </FocusModal.Body>
        </FocusModal.Content>
      </FocusModal>

      {/* Delete confirmation */}
      <Prompt open={!!deletingId} onOpenChange={(v) => !v && setDeletingId(null)}>
        <Prompt.Content>
          <Prompt.Header>
            <Prompt.Title>Xoá bài đăng</Prompt.Title>
            <Prompt.Description>
              Ảnh sẽ bị gỡ khỏi trang chủ. Bạn chắc chắn?
            </Prompt.Description>
          </Prompt.Header>
          <Prompt.Footer>
            <Prompt.Cancel>Huỷ</Prompt.Cancel>
            <Prompt.Action
              onClick={() => deletingId && remove.mutate(deletingId)}
            >
              Xoá
            </Prompt.Action>
          </Prompt.Footer>
        </Prompt.Content>
      </Prompt>
    </Container>
  );
};

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col gap-1.5">
    <Label size="small">{label}</Label>
    {children}
  </div>
);

export default SocialPanel;
