import { Photo, Plus, PencilSquare, Trash, Spinner } from "@medusajs/icons";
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
  Switch,
  Table,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { uploadAdminFile, uploadAdminImage } from "../../lib/media";
import { sdk } from "../../lib/sdk";

type HomeBanner = {
  id: string;
  title: string;
  eyebrow: string | null;
  subtitle: string | null;
  cta_label: string | null;
  image_url: string;
  video_url: string | null;
  link_url: string;
  rank: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
};

type BannersResponse = { banners: HomeBanner[]; count: number };

// Payload shape for create/update (dates as ISO strings or null).
type BannerForm = {
  title: string;
  eyebrow: string;
  subtitle: string;
  cta_label: string;
  image_url: string;
  video_url: string;
  link_url: string;
  rank: number;
  is_active: boolean;
  starts_at: string;
  ends_at: string;
};

const EMPTY_FORM: BannerForm = {
  title: "",
  eyebrow: "",
  subtitle: "",
  cta_label: "",
  image_url: "",
  video_url: "",
  link_url: "",
  rank: 0,
  is_active: true,
  starts_at: "",
  ends_at: "",
};

// <input type="datetime-local"> expects "YYYY-MM-DDTHH:mm"; strip the seconds/
// timezone from the stored ISO string, and treat "" as null when saving.
const toLocalInput = (iso: string | null): string =>
  iso ? new Date(iso).toISOString().slice(0, 16) : "";
const fromLocalInput = (v: string): string | null =>
  v ? new Date(v).toISOString() : null;

const BannersPanel = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<HomeBanner | null>(null);
  const [form, setForm] = useState<BannerForm>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery<BannersResponse>({
    queryKey: ["admin-home-banners"],
    queryFn: () => sdk.client.fetch("/admin/home-banners"),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-home-banners"] });

  const save = useMutation({
    mutationFn: (payload: BannerForm) => {
      const body = {
        title: payload.title,
        eyebrow: payload.eyebrow || null,
        subtitle: payload.subtitle || null,
        cta_label: payload.cta_label || null,
        image_url: payload.image_url,
        video_url: payload.video_url.trim() || null,
        link_url: payload.link_url,
        rank: Number(payload.rank) || 0,
        is_active: payload.is_active,
        starts_at: fromLocalInput(payload.starts_at),
        ends_at: fromLocalInput(payload.ends_at),
      };
      const path = editing
        ? `/admin/home-banners/${editing.id}`
        : "/admin/home-banners";
      return sdk.client.fetch(path, { method: "POST", body });
    },
    onSuccess: () => {
      invalidate();
      toast.success(editing ? "Đã cập nhật banner" : "Đã tạo banner");
      setOpen(false);
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể lưu banner"),
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      sdk.client.fetch(`/admin/home-banners/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      invalidate();
      toast.success("Đã xoá banner");
    },
    onError: () => toast.error("Không thể xoá banner"),
    onSettled: () => setDeletingId(null),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (banner: HomeBanner) => {
    setEditing(banner);
    setForm({
      title: banner.title,
      eyebrow: banner.eyebrow ?? "",
      subtitle: banner.subtitle ?? "",
      cta_label: banner.cta_label ?? "",
      image_url: banner.image_url,
      video_url: banner.video_url ?? "",
      link_url: banner.link_url,
      rank: banner.rank,
      is_active: banner.is_active,
      starts_at: toLocalInput(banner.starts_at),
      ends_at: toLocalInput(banner.ends_at),
    });
    setOpen(true);
  };

  const handleVideoUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadAdminFile(file);
      setForm((f) => ({ ...f, video_url: url }));
      toast.success("Đã tải video lên");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tải video thất bại");
    } finally {
      setUploading(false);
    }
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

  const banners = data?.banners ?? [];

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Banner trang chủ</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Quản lý banner hero / chương trình khuyến mãi hiển thị đầu trang chủ.
          </Text>
        </div>
        <Button variant="primary" onClick={openCreate}>
          <Plus /> Thêm banner
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="animate-spin" />
        </div>
      ) : banners.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <Text className="text-ui-fg-subtle">
            Chưa có banner nào. Trang chủ đang dùng banner mặc định.
          </Text>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Ảnh</Table.HeaderCell>
              <Table.HeaderCell>Tên / Tiêu đề</Table.HeaderCell>
              <Table.HeaderCell>Link</Table.HeaderCell>
              <Table.HeaderCell>Thứ tự</Table.HeaderCell>
              <Table.HeaderCell>Trạng thái</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {banners.map((b) => (
              <Table.Row key={b.id}>
                <Table.Cell>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.image_url}
                    alt={b.title}
                    className="h-12 w-20 rounded-md object-cover"
                  />
                </Table.Cell>
                <Table.Cell>
                  <div className="flex flex-col">
                    <span className="font-medium text-ui-fg-base">{b.title}</span>
                    {b.eyebrow && (
                      <span className="text-ui-fg-subtle text-xs">{b.eyebrow}</span>
                    )}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <span className="text-ui-fg-subtle text-xs">{b.link_url}</span>
                </Table.Cell>
                <Table.Cell>{b.rank}</Table.Cell>
                <Table.Cell>
                  <Badge color={b.is_active ? "green" : "grey"} size="2xsmall">
                    {b.is_active ? "Đang bật" : "Tắt"}
                  </Badge>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex items-center justify-end gap-2">
                    <IconButton
                      size="small"
                      variant="transparent"
                      onClick={() => openEdit(b)}
                    >
                      <PencilSquare />
                    </IconButton>
                    <IconButton
                      size="small"
                      variant="transparent"
                      onClick={() => setDeletingId(b.id)}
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
              disabled={!form.title || !form.image_url || !form.link_url || save.isPending}
              onClick={() => save.mutate(form)}
            >
              {save.isPending ? "Đang lưu…" : "Lưu"}
            </Button>
          </FocusModal.Header>
          <FocusModal.Body className="flex flex-col items-center overflow-y-auto py-8">
            <div className="flex w-full max-w-lg flex-col gap-4">
              <Heading level="h2">
                {editing ? "Sửa banner" : "Thêm banner"}
              </Heading>

              {/* Image upload */}
              <div className="flex flex-col gap-2">
                <Label>Ảnh banner *</Label>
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
                <Button
                  variant="secondary"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {uploading ? "Đang tải…" : "Tải ảnh lên"}
                </Button>
              </div>

              <Field label="Video nền (không bắt buộc)">
                <Input
                  value={form.video_url}
                  onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                  placeholder="/video/hero-editorial.mp4 hoặc đường dẫn .mp4"
                />
                <Text size="small" className="text-ui-fg-subtle">
                  Video chạy im lặng, lặp lại phía trên ảnh banner; ảnh vẫn là
                  thứ khách thấy trước. Nên dùng .mp4 ngắn (khoảng 10 giây,
                  dưới 3 MB).
                </Text>
                <input
                  ref={videoRef}
                  type="file"
                  accept="video/mp4"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      void handleVideoUpload(file);
                    }
                    e.target.value = "";
                  }}
                />
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="small"
                    disabled={uploading}
                    onClick={() => videoRef.current?.click()}
                  >
                    Tải video lên
                  </Button>
                  {form.video_url && (
                    <Button
                      variant="transparent"
                      size="small"
                      onClick={() => setForm({ ...form, video_url: "" })}
                    >
                      Bỏ video
                    </Button>
                  )}
                </div>
              </Field>

              <Field label="Tên chương trình / Tiêu đề *">
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Sale cuối tuần -20%"
                />
              </Field>

              <Field label="Nhãn nhỏ (eyebrow)">
                <Input
                  value={form.eyebrow}
                  onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                  placeholder="Ưu đãi tuần này"
                />
              </Field>

              <Field label="Mô tả">
                <Textarea
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="Giảm đến 20% cho các thiết kế bán chạy."
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Chữ nút (CTA)">
                  <Input
                    value={form.cta_label}
                    onChange={(e) =>
                      setForm({ ...form, cta_label: e.target.value })
                    }
                    placeholder="Mua ngay"
                  />
                </Field>
                <Field label="Thứ tự hiển thị">
                  <Input
                    type="number"
                    value={form.rank}
                    onChange={(e) =>
                      setForm({ ...form, rank: Number(e.target.value) })
                    }
                  />
                </Field>
              </div>

              <Field label="Link đích *">
                <Input
                  value={form.link_url}
                  onChange={(e) => setForm({ ...form, link_url: e.target.value })}
                  placeholder="/collections/sale-20 hoặc /categories/men"
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Bắt đầu (tuỳ chọn)">
                  <Input
                    type="datetime-local"
                    value={form.starts_at}
                    onChange={(e) =>
                      setForm({ ...form, starts_at: e.target.value })
                    }
                  />
                </Field>
                <Field label="Kết thúc (tuỳ chọn)">
                  <Input
                    type="datetime-local"
                    value={form.ends_at}
                    onChange={(e) => setForm({ ...form, ends_at: e.target.value })}
                  />
                </Field>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={form.is_active}
                  onCheckedChange={(v) => setForm({ ...form, is_active: v })}
                />
                <Label>Bật hiển thị</Label>
              </div>
            </div>
          </FocusModal.Body>
        </FocusModal.Content>
      </FocusModal>

      {/* Delete confirmation */}
      <Prompt open={!!deletingId} onOpenChange={(v) => !v && setDeletingId(null)}>
        <Prompt.Content>
          <Prompt.Header>
            <Prompt.Title>Xoá banner</Prompt.Title>
            <Prompt.Description>
              Banner sẽ bị gỡ khỏi trang chủ. Bạn chắc chắn?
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

export default BannersPanel;
