import { PencilSquare, Photo, Plus, Spinner } from "@medusajs/icons";
import {
  Badge,
  Button,
  Container,
  FocusModal,
  Heading,
  IconButton,
  Input,
  Label,
  Table,
  Text,
  toast,
} from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { thumbOf, uploadAdminImage } from "../../lib/media";
import { sdk } from "../../lib/sdk";
import { TextField } from "../store-content/fields";

// Storefront presentation of each collection. Medusa collections only have a
// title and a handle, so everything else lives in the collection's metadata
// (flat string keys): cover, tile description, and the campaign-style page —
// hero photo/video, label, lead paragraph, story block and season dates. The
// storefront reads the same keys in lib/util/collection-campaign.ts.
//
// Products are still assigned on the native collection page (linked from each
// row); this panel creates a collection and edits how it is presented.
type Collection = {
  id: string;
  title: string;
  handle: string;
  metadata: Record<string, unknown> | null;
};

type CollectionsResponse = { collections: Collection[]; count: number };

// The metadata keys this panel owns. Other keys on the collection are kept.
const TEXT_KEYS = [
  "thumbnail",
  "description",
  "eyebrow",
  "hero_image",
  "hero_video",
  "intro",
  "story_title",
  "story_body",
  "story_image",
  "season_start",
  "season_end",
] as const;

type Key = (typeof TEXT_KEYS)[number];
type Form = Record<Key, string>;

const read = (metadata: Collection["metadata"], key: Key): string => {
  const value = metadata?.[key];
  return typeof value === "string" ? value : "";
};

const toForm = (metadata: Collection["metadata"]): Form =>
  Object.fromEntries(TEXT_KEYS.map((k) => [k, read(metadata, k)])) as Form;

// Today in Vietnam as YYYY-MM-DD, to compare with the season dates.
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(
    new Date()
  );

const seasonStatus = (
  metadata: Collection["metadata"]
): { label: string; color: "green" | "grey" | "blue" } | null => {
  const start = read(metadata, "season_start");
  const end = read(metadata, "season_end");
  if (!start && !end) {
    return null;
  }
  const now = today();
  if (start && now < start) {
    return { label: "Sắp diễn ra", color: "blue" };
  }
  if (end && now > end) {
    return { label: "Đã kết thúc", color: "grey" };
  }
  return { label: "Đang diễn ra", color: "green" };
};

// Bundled covers are storefront paths (/hero/…). The admin runs on the
// backend origin and can only preview uploaded (absolute) URLs.
const previewable = (url: string) => /^https?:\/\//.test(url);

const ImageField = ({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      onChange(await uploadAdminImage(file));
      toast.success("Đã tải ảnh lên");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tải ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Label size="small">{label}</Label>
      <Text size="small" className="text-ui-fg-subtle">
        {hint}
      </Text>
      <div className="flex items-center gap-3">
        {previewable(value) ? (
          <img
            src={value}
            alt=""
            className="h-20 w-28 rounded-md object-cover"
          />
        ) : (
          <div className="flex h-20 w-28 items-center justify-center rounded-md bg-ui-bg-subtle">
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
              void upload(file);
            }
            e.target.value = "";
          }}
        />
        <Button
          variant="secondary"
          size="small"
          isLoading={uploading}
          onClick={() => fileRef.current?.click()}
        >
          Tải ảnh lên
        </Button>
        {value && (
          <Button variant="transparent" size="small" onClick={() => onChange("")}>
            Xoá ảnh
          </Button>
        )}
      </div>
      {value && !previewable(value) && (
        <Text size="small" className="text-ui-fg-subtle">
          Đang dùng ảnh có sẵn của storefront ({value}).
        </Text>
      )}
    </div>
  );
};

const CollectionsPanel = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Collection | null>(null);
  const [form, setForm] = useState<Form>(toForm(null));
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const { data, isLoading } = useQuery<CollectionsResponse>({
    queryKey: ["admin-collections-media"],
    queryFn: () =>
      sdk.client.fetch("/admin/collections", {
        query: { fields: "id,title,handle,metadata", limit: 200 },
      }),
  });

  const collections = data?.collections ?? [];
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-collections-media"] });

  const openEdit = (c: Collection) => {
    setEditing(c);
    setForm(toForm(c.metadata));
  };

  const set = (key: Key) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = useMutation({
    mutationFn: () => {
      if (!editing) {
        throw new Error("Không có bộ sưu tập đang chọn");
      }
      // Empty fields are stored as null so the storefront treats them as unset.
      const owned = Object.fromEntries(
        TEXT_KEYS.map((k) => [k, form[k].trim() || null])
      );
      return sdk.admin.productCollection.update(editing.id, {
        metadata: { ...(editing.metadata ?? {}), ...owned },
      });
    },
    onSuccess: () => {
      invalidate();
      toast.success("Đã lưu — storefront được cập nhật ngay");
      setEditing(null);
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể lưu"),
  });

  const create = useMutation({
    // The handle is left out so Medusa derives it from the title.
    mutationFn: () =>
      sdk.admin.productCollection.create({ title: newTitle.trim() }),
    onSuccess: ({ collection }) => {
      invalidate();
      setCreating(false);
      setNewTitle("");
      toast.success("Đã tạo bộ sưu tập");
      openEdit({
        id: collection.id,
        title: collection.title,
        handle: collection.handle,
        metadata: collection.metadata ?? null,
      });
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể tạo bộ sưu tập"),
  });

  const seasonValid =
    !form.season_start || !form.season_end || form.season_start <= form.season_end;

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Bộ sưu tập</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Ảnh bìa, trang giới thiệu và thời gian diễn ra của từng bộ sưu tập
            trên storefront. Sản phẩm được gán ở trang bộ sưu tập gốc (bấm vào
            tên).
          </Text>
        </div>
        <Button size="small" onClick={() => setCreating(true)}>
          <Plus /> Tạo bộ sưu tập
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="animate-spin" />
        </div>
      ) : collections.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <Text className="text-ui-fg-subtle">Chưa có bộ sưu tập nào.</Text>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Ảnh</Table.HeaderCell>
              <Table.HeaderCell>Tên</Table.HeaderCell>
              <Table.HeaderCell>Trang giới thiệu</Table.HeaderCell>
              <Table.HeaderCell>Mùa</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {collections.map((c) => {
              const thumb = thumbOf(c.metadata);
              const status = seasonStatus(c.metadata);
              const start = read(c.metadata, "season_start");
              const end = read(c.metadata, "season_end");
              return (
                <Table.Row key={c.id}>
                  <Table.Cell>
                    {previewable(thumb) ? (
                      <img
                        src={thumb}
                        alt={c.title}
                        className="h-12 w-20 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-20 items-center justify-center rounded-md bg-ui-bg-subtle">
                        <Photo className="text-ui-fg-muted" />
                      </div>
                    )}
                  </Table.Cell>
                  <Table.Cell>
                    <Link
                      to={`/collections/${c.id}`}
                      className="font-medium text-ui-fg-base hover:underline"
                    >
                      {c.title}
                    </Link>
                    <div className="text-ui-fg-subtle text-xs">/{c.handle}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="text-ui-fg-subtle text-xs">
                      {read(c.metadata, "hero_image")
                        ? "Kiểu chiến dịch"
                        : "Mặc định"}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    {status ? (
                      <div className="flex flex-col items-start gap-1">
                        <Badge size="2xsmall" color={status.color}>
                          {status.label}
                        </Badge>
                        <span className="text-ui-fg-subtle text-xs">
                          {start || "…"} → {end || "…"}
                        </span>
                      </div>
                    ) : (
                      <span className="text-ui-fg-muted text-xs">—</span>
                    )}
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center justify-end">
                      <IconButton
                        size="small"
                        variant="transparent"
                        aria-label={`Sửa ${c.title}`}
                        onClick={() => openEdit(c)}
                      >
                        <PencilSquare />
                      </IconButton>
                    </div>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table>
      )}

      {/* Create */}
      <FocusModal
        open={creating}
        onOpenChange={(open) => !open && setCreating(false)}
      >
        <FocusModal.Content>
          <FocusModal.Header>
            <Button
              disabled={!newTitle.trim()}
              isLoading={create.isPending}
              onClick={() => create.mutate()}
            >
              Tạo
            </Button>
          </FocusModal.Header>
          <FocusModal.Body className="flex flex-col items-center overflow-y-auto py-8">
            <div className="flex w-full max-w-lg flex-col gap-4">
              <Heading level="h2">Bộ sưu tập mới</Heading>
              <TextField
                label="Tên bộ sưu tập (ví dụ: Hè 2027)"
                value={newTitle}
                maxLength={80}
                onChange={setNewTitle}
              />
              <Text size="small" className="text-ui-fg-subtle">
                Đường dẫn được tạo từ tên. Sau khi tạo, bạn điền ảnh và nội dung
                ở bước kế tiếp, rồi gán sản phẩm ở trang bộ sưu tập gốc.
              </Text>
            </div>
          </FocusModal.Body>
        </FocusModal.Content>
      </FocusModal>

      {/* Edit presentation */}
      <FocusModal
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <FocusModal.Content>
          <FocusModal.Header>
            <Button
              disabled={!seasonValid}
              isLoading={save.isPending}
              onClick={() => save.mutate()}
            >
              Lưu
            </Button>
          </FocusModal.Header>
          <FocusModal.Body className="flex flex-col items-center overflow-y-auto py-8">
            <div className="flex w-full max-w-2xl flex-col gap-8 px-6">
              <Heading level="h2">{editing?.title}</Heading>

              <section className="flex flex-col gap-4">
                <Heading level="h3">Ô bộ sưu tập</Heading>
                <ImageField
                  label="Ảnh bìa (dọc)"
                  hint="Hiển thị trên trang chủ, trang danh sách bộ sưu tập và menu. Nên dùng ảnh dọc 2:3."
                  value={form.thumbnail}
                  onChange={set("thumbnail")}
                />
                <TextField
                  label="Mô tả một dòng"
                  value={form.description}
                  maxLength={140}
                  onChange={set("description")}
                />
              </section>

              <section className="flex flex-col gap-4">
                <Heading level="h3">Trang bộ sưu tập kiểu chiến dịch</Heading>
                <ImageField
                  label="Ảnh đầu trang (ngang)"
                  hint="Có ảnh này thì trang bộ sưu tập mở đầu bằng ảnh toàn chiều rộng. Nên dùng ảnh ngang 16:9, chủ thể không nằm ở góc dưới bên trái (chỗ đặt chữ)."
                  value={form.hero_image}
                  onChange={set("hero_image")}
                />
                <TextField
                  label="Video nền (đường dẫn .mp4, không bắt buộc)"
                  value={form.hero_video}
                  maxLength={500}
                  onChange={set("hero_video")}
                />
                <Text size="small" className="text-ui-fg-subtle">
                  Video chạy im lặng, lặp lại phía trên ảnh đầu trang; ảnh vẫn
                  là thứ khách thấy trước. Nên ngắn (dưới 15 giây, dưới 5 MB).
                </Text>
                <TextField
                  label="Dòng nhỏ phía trên tên (ví dụ: Mùa lễ hội 2026)"
                  value={form.eyebrow}
                  maxLength={40}
                  onChange={set("eyebrow")}
                />
                <TextField
                  label="Đoạn giới thiệu"
                  value={form.intro}
                  maxLength={300}
                  multiline
                  onChange={set("intro")}
                />
              </section>

              <section className="flex flex-col gap-4">
                <Heading level="h3">Khối câu chuyện (dưới lưới sản phẩm)</Heading>
                <TextField
                  label="Tiêu đề"
                  value={form.story_title}
                  maxLength={80}
                  onChange={set("story_title")}
                />
                <TextField
                  label="Nội dung"
                  value={form.story_body}
                  maxLength={600}
                  multiline
                  onChange={set("story_body")}
                />
                <ImageField
                  label="Ảnh"
                  hint="Không bắt buộc. Khối chỉ hiện khi có cả tiêu đề và nội dung."
                  value={form.story_image}
                  onChange={set("story_image")}
                />
              </section>

              <section className="flex flex-col gap-4">
                <Heading level="h3">Thời gian diễn ra</Heading>
                <Text size="small" className="text-ui-fg-subtle">
                  Trong khoảng này bộ sưu tập được đưa lên mục "Theo mùa" ở
                  trang chủ, xếp đầu trang danh sách và gắn nhãn "Đang diễn
                  ra". Hết hạn, bộ sưu tập vẫn mở được như bình thường. Để
                  trống cả hai nếu không theo mùa.
                </Text>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label size="small">Bắt đầu</Label>
                    <Input
                      type="date"
                      value={form.season_start}
                      onChange={(e) => set("season_start")(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label size="small">Kết thúc</Label>
                    <Input
                      type="date"
                      value={form.season_end}
                      onChange={(e) => set("season_end")(e.target.value)}
                    />
                  </div>
                </div>
                {!seasonValid && (
                  <Text size="small" className="text-ui-fg-error">
                    Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.
                  </Text>
                )}
              </section>
            </div>
          </FocusModal.Body>
        </FocusModal.Content>
      </FocusModal>
    </Container>
  );
};

export default CollectionsPanel;
