import { defineRouteConfig } from "@medusajs/admin-sdk";
import { DocumentText, Plus, Spinner, Trash } from "@medusajs/icons";
import {
  Button,
  Container,
  Heading,
  IconButton,
  Input,
  Label,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { uploadAdminImage } from "../../lib/media";
import { sdk } from "../../lib/sdk";

// Storefront copy an operator can change without a deploy: the announcement
// strip above the header, the four promises at the bottom of the home page,
// and the brand-story block. Saving refreshes the storefront straight away.
type StorefrontContent = {
  announcement_messages: string[];
  usp_items: { title: string; desc: string }[];
  story: {
    eyebrow: string;
    title: string;
    body: string;
    cta_label: string;
    link_url: string;
    image_url: string;
  };
};

type ContentResponse = { content: StorefrontContent };

const QUERY_KEY = ["admin-store-content"];
const MAX_MESSAGES = 6;

const STORY_FIELDS: {
  key: Exclude<keyof StorefrontContent["story"], "body" | "image_url">;
  label: string;
}[] = [
  { key: "eyebrow", label: "Dòng nhỏ phía trên" },
  { key: "title", label: "Tiêu đề" },
  { key: "cta_label", label: "Chữ trên nút" },
  { key: "link_url", label: "Link đích (ví dụ /about)" },
];

const StoreContentPage = () => {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<StorefrontContent | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data, isLoading, isError } = useQuery<ContentResponse>({
    queryKey: QUERY_KEY,
    queryFn: () => sdk.client.fetch("/admin/store-content"),
  });

  // Fill the form once the saved copy arrives; later refetches must not
  // overwrite what the operator is typing.
  useEffect(() => {
    if (data?.content) {
      setForm((current) => current ?? data.content);
    }
  }, [data]);

  const save = useMutation({
    mutationFn: (content: StorefrontContent) =>
      sdk.client.fetch<ContentResponse>("/admin/store-content", {
        method: "POST",
        body: content,
      }),
    onSuccess: ({ content }) => {
      queryClient.setQueryData(QUERY_KEY, { content });
      setForm(content);
      toast.success("Đã lưu — storefront được cập nhật ngay");
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể lưu nội dung"),
  });

  if (isLoading || (!form && !isError)) {
    return (
      <Container className="flex items-center justify-center py-16">
        <Spinner className="animate-spin" />
      </Container>
    );
  }

  if (isError || !form) {
    return (
      <Container className="px-6 py-16 text-center">
        <Text className="text-ui-fg-subtle">Không tải được nội dung.</Text>
      </Container>
    );
  }

  const setMessage = (index: number, value: string) =>
    setForm({
      ...form,
      announcement_messages: form.announcement_messages.map((m, i) =>
        i === index ? value : m
      ),
    });

  const setUsp = (index: number, field: "title" | "desc", value: string) =>
    setForm({
      ...form,
      usp_items: form.usp_items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    });

  const setStory = (field: keyof StorefrontContent["story"], value: string) =>
    setForm({ ...form, story: { ...form.story, [field]: value } });

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      setStory("image_url", await uploadAdminImage(file));
      toast.success("Đã tải ảnh lên");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tải ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  // Bundled defaults are storefront paths (/hero/…); the admin runs on the
  // backend origin and cannot preview those, only uploaded (absolute) URLs.
  const previewable = /^https?:\/\//.test(form.story.image_url);

  const hasEmptyField =
    form.announcement_messages.some((m) => !m.trim()) ||
    form.usp_items.some((u) => !u.title.trim() || !u.desc.trim()) ||
    Object.values(form.story).some((v) => !v.trim());

  return (
    <div className="flex flex-col gap-y-4">
      <Container className="divide-y p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <Heading level="h2">Nội dung cửa hàng</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Chữ và ảnh hiển thị trên storefront. Lưu xong là khách thấy ngay.
            </Text>
          </div>
          <Button
            onClick={() => save.mutate(form)}
            isLoading={save.isPending}
            disabled={hasEmptyField || uploading}
          >
            Lưu thay đổi
          </Button>
        </div>
      </Container>

      <Container className="divide-y p-0">
        <div className="px-6 py-4">
          <Heading level="h3">Thanh thông báo</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Các dòng chạy luân phiên ở dải đen trên cùng. Chỉ ghi những cam kết
            cửa hàng thật sự thực hiện.
          </Text>
        </div>
        <div className="flex flex-col gap-y-3 px-6 py-4">
          {form.announcement_messages.map((message, index) => (
            <div key={index} className="flex items-center gap-x-2">
              <Input
                value={message}
                maxLength={80}
                aria-label={`Thông báo ${index + 1}`}
                onChange={(e) => setMessage(index, e.target.value)}
              />
              <IconButton
                variant="transparent"
                aria-label="Xoá dòng"
                disabled={form.announcement_messages.length === 1}
                onClick={() =>
                  setForm({
                    ...form,
                    announcement_messages: form.announcement_messages.filter(
                      (_, i) => i !== index
                    ),
                  })
                }
              >
                <Trash />
              </IconButton>
            </div>
          ))}
          <div>
            <Button
              variant="secondary"
              size="small"
              disabled={form.announcement_messages.length >= MAX_MESSAGES}
              onClick={() =>
                setForm({
                  ...form,
                  announcement_messages: [...form.announcement_messages, ""],
                })
              }
            >
              <Plus /> Thêm dòng
            </Button>
          </div>
        </div>
      </Container>

      <Container className="divide-y p-0">
        <div className="px-6 py-4">
          <Heading level="h3">Bốn cam kết cuối trang chủ</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Lưới bốn ô ngay trên chân trang: tiêu đề ngắn và một dòng mô tả.
          </Text>
        </div>
        <div className="grid grid-cols-1 gap-4 px-6 py-4 md:grid-cols-2">
          {form.usp_items.map((item, index) => (
            <div key={index} className="flex flex-col gap-y-2">
              <Label size="small">Ô {index + 1}</Label>
              <Input
                value={item.title}
                maxLength={40}
                placeholder="Tiêu đề"
                onChange={(e) => setUsp(index, "title", e.target.value)}
              />
              <Input
                value={item.desc}
                maxLength={80}
                placeholder="Mô tả"
                onChange={(e) => setUsp(index, "desc", e.target.value)}
              />
            </div>
          ))}
        </div>
      </Container>

      <Container className="divide-y p-0">
        <div className="px-6 py-4">
          <Heading level="h3">Khối câu chuyện thương hiệu</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Khối ảnh và chữ chia đôi trên trang chủ.
          </Text>
        </div>
        <div className="grid grid-cols-1 gap-4 px-6 py-4 md:grid-cols-2">
          {STORY_FIELDS.map(({ key, label }) => (
            <div key={key} className="flex flex-col gap-y-2">
              <Label size="small">{label}</Label>
              <Input
                value={form.story[key]}
                onChange={(e) => setStory(key, e.target.value)}
              />
            </div>
          ))}
          <div className="flex flex-col gap-y-2 md:col-span-2">
            <Label size="small">Đoạn mô tả</Label>
            <Textarea
              value={form.story.body}
              maxLength={300}
              rows={3}
              onChange={(e) => setStory("body", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-y-2 md:col-span-2">
            <Label size="small">Ảnh</Label>
            <div className="flex items-center gap-x-4">
              {previewable && (
                <img
                  src={form.story.image_url}
                  alt=""
                  className="h-20 w-28 rounded-md object-cover"
                />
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
              <Button
                variant="secondary"
                size="small"
                isLoading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                Tải ảnh mới
              </Button>
              <Text size="small" className="text-ui-fg-subtle">
                {previewable
                  ? "Ảnh đã tải lên."
                  : `Đang dùng ảnh mặc định (${form.story.image_url}).`}
              </Text>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};

export const config = defineRouteConfig({
  label: "Nội dung cửa hàng",
  icon: DocumentText,
});

export default StoreContentPage;
