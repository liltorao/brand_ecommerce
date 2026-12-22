import { defineRouteConfig } from "@medusajs/admin-sdk";
import { DocumentText, Spinner } from "@medusajs/icons";
import { Button, Container, Heading, Label, Text, toast } from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { uploadAdminImage } from "../../lib/media";
import { sdk } from "../../lib/sdk";
import { AmountField, ListEditor, Section, TextField } from "./fields";

// Storefront copy and settings an operator can change without a deploy.
// Saving refreshes the storefront straight away. The shape mirrors
// StorefrontContent in src/modules/store-content/content.ts.
type StorefrontContent = {
  free_shipping_threshold: number;
  announcement_messages: string[];
  price_bands: { label: string; min: number | null; max: number | null }[];
  usp_items: { title: string; desc: string }[];
  story: {
    eyebrow: string;
    title: string;
    body: string;
    cta_label: string;
    link_url: string;
    image_url: string;
    video_url?: string;
  };
  social: {
    eyebrow: string;
    title: string;
    body: string;
    hashtag?: string;
    profile_url?: string;
  };
  offers: {
    hero_title: string;
    hero_body: string;
    benefits: { title: string; body: string }[];
  };
  about: {
    hero_eyebrow: string;
    hero_title: string;
    hero_body: string;
    story_title: string;
    story_paragraphs: string[];
    stats: { value: string; label: string }[];
    pillars_title: string;
    pillars: { title: string; body: string }[];
    cta_title: string;
    cta_body: string;
  };
};

type ContentResponse = { content: StorefrontContent };

const QUERY_KEY = ["admin-store-content"];

// Fields that may be left empty.
const OPTIONAL_KEYS = new Set(["video_url", "hashtag", "profile_url"]);

// True when any required text anywhere in the document is blank (numbers and
// nulls are validated separately).
const hasBlankText = (value: unknown): boolean => {
  if (typeof value === "string") {
    return !value.trim();
  }
  if (Array.isArray(value)) {
    return value.some(hasBlankText);
  }
  if (value && typeof value === "object") {
    return Object.entries(value).some(
      ([key, v]) => !OPTIONAL_KEYS.has(key) && hasBlankText(v)
    );
  }
  return false;
};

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

  const set = (patch: Partial<StorefrontContent>) =>
    setForm({ ...form, ...patch });
  const setStory = (patch: Partial<StorefrontContent["story"]>) =>
    set({ story: { ...form.story, ...patch } });
  const setSocial = (patch: Partial<StorefrontContent["social"]>) =>
    set({ social: { ...form.social, ...patch } });
  const setOffers = (patch: Partial<StorefrontContent["offers"]>) =>
    set({ offers: { ...form.offers, ...patch } });
  const setAbout = (patch: Partial<StorefrontContent["about"]>) =>
    set({ about: { ...form.about, ...patch } });

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      setStory({ image_url: await uploadAdminImage(file) });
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

  const bandsValid = form.price_bands.every(
    (b) =>
      (b.min !== null || b.max !== null) &&
      (b.min === null || b.max === null || b.min < b.max)
  );
  const canSave =
    !hasBlankText(form) &&
    bandsValid &&
    form.free_shipping_threshold >= 1000 &&
    !uploading;

  return (
    <div className="flex flex-col gap-y-4">
      <Container className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Nội dung cửa hàng</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Chữ, ảnh và thiết lập hiển thị trên storefront. Lưu xong là khách
            thấy ngay. Gõ {"{freeship}"} ở bất kỳ ô chữ nào để chèn ngưỡng
            freeship hiện tại (ví dụ 500K).
          </Text>
        </div>
        <Button
          onClick={() => save.mutate(form)}
          isLoading={save.isPending}
          disabled={!canSave}
        >
          Lưu thay đổi
        </Button>
      </Container>

      <Section
        title="Ngưỡng miễn phí vận chuyển"
        hint="Tiền hàng (sau giảm giá) từ mức này trở lên được miễn phí vận chuyển. Lưu sẽ đổi luôn quy tắc tính phí ở bước thanh toán."
      >
        <div className="max-w-xs">
          <AmountField
            label="Ngưỡng (₫)"
            value={form.free_shipping_threshold}
            onChange={(v) => set({ free_shipping_threshold: v ?? 0 })}
          />
        </div>
      </Section>

      <Section
        title="Thanh thông báo"
        hint="Các dòng chạy luân phiên ở dải đen trên cùng. Chỉ ghi những cam kết cửa hàng thật sự thực hiện."
      >
        <ListEditor
          items={form.announcement_messages}
          onChange={(announcement_messages) => set({ announcement_messages })}
          blank=""
          min={1}
          max={6}
          addLabel="Thêm dòng"
          renderItem={(message, update) => (
            <TextField value={message} onChange={update} maxLength={80} />
          )}
        />
      </Section>

      <Section
        title="Mua theo giá (trang chủ)"
        hint="Mỗi ô mở trang cửa hàng đã lọc theo khoảng giá. Để trống một đầu nếu không giới hạn; nên chỉnh để ô nào cũng có sản phẩm."
      >
        <ListEditor
          items={form.price_bands}
          onChange={(price_bands) => set({ price_bands })}
          blank={{ label: "", min: null, max: null }}
          min={2}
          max={6}
          addLabel="Thêm khoảng giá"
          renderItem={(band, update) => (
            <div className="grid grid-cols-3 gap-2">
              <TextField
                value={band.label}
                maxLength={30}
                onChange={(label) => update({ ...band, label })}
              />
              <AmountField
                value={band.min}
                placeholder="Giá từ (₫)"
                onChange={(min) => update({ ...band, min })}
              />
              <AmountField
                value={band.max}
                placeholder="Giá đến (₫)"
                onChange={(max) => update({ ...band, max })}
              />
            </div>
          )}
        />
        {!bandsValid && (
          <Text size="small" className="text-ui-fg-error">
            Mỗi khoảng cần ít nhất một mốc giá, và giá từ phải nhỏ hơn giá đến.
          </Text>
        )}
      </Section>

      <Section
        title="Bốn cam kết cuối trang chủ"
        hint="Lưới bốn ô ngay trên chân trang: tiêu đề ngắn và một dòng mô tả."
      >
        <ListEditor
          items={form.usp_items}
          onChange={(usp_items) => set({ usp_items })}
          blank={{ title: "", desc: "" }}
          min={4}
          max={4}
          addLabel=""
          renderItem={(item, update, index) => (
            <div className="grid grid-cols-2 gap-2">
              <TextField
                label={`Ô ${index + 1} — tiêu đề`}
                value={item.title}
                maxLength={40}
                onChange={(title) => update({ ...item, title })}
              />
              <TextField
                label="Mô tả"
                value={item.desc}
                maxLength={80}
                onChange={(desc) => update({ ...item, desc })}
              />
            </div>
          )}
        />
      </Section>

      <Section
        title="Khối câu chuyện thương hiệu (trang chủ)"
        hint="Khối ảnh và chữ chia đôi trên trang chủ."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            label="Dòng nhỏ phía trên"
            value={form.story.eyebrow}
            maxLength={40}
            onChange={(eyebrow) => setStory({ eyebrow })}
          />
          <TextField
            label="Tiêu đề"
            value={form.story.title}
            maxLength={80}
            onChange={(title) => setStory({ title })}
          />
          <TextField
            label="Chữ trên nút"
            value={form.story.cta_label}
            maxLength={40}
            onChange={(cta_label) => setStory({ cta_label })}
          />
          <TextField
            label="Link đích (ví dụ /about)"
            value={form.story.link_url}
            maxLength={200}
            onChange={(link_url) => setStory({ link_url })}
          />
        </div>
        <TextField
          label="Đoạn mô tả"
          value={form.story.body}
          maxLength={300}
          multiline
          onChange={(body) => setStory({ body })}
        />
        <div className="flex flex-col gap-y-2">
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
        <TextField
          label="Video nền (đường dẫn .mp4, không bắt buộc)"
          value={form.story.video_url ?? ""}
          maxLength={500}
          onChange={(video_url) => setStory({ video_url })}
        />
        <Text size="small" className="text-ui-fg-subtle">
          Video chạy im lặng, lặp lại phía trên ảnh khi khối này nằm trong màn
          hình. Để trống nếu chỉ muốn dùng ảnh. Có thể tải video lên ở "Tuỳ
          chỉnh ảnh" → Banner rồi dán đường dẫn vào đây.
        </Text>
      </Section>

      <Section
        title="Outfit từ mạng xã hội"
        hint='Tiêu đề của dải ảnh khách mặc đồ thương hiệu, ngay dưới khối câu chuyện ở trang chủ. Ảnh được quản lý ở "Tuỳ chỉnh ảnh" → Mạng xã hội; chưa có ảnh nào thì cả mục không hiển thị.'
      >
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Nhãn nhỏ"
            value={form.social.eyebrow}
            maxLength={40}
            onChange={(eyebrow) => setSocial({ eyebrow })}
          />
          <TextField
            label="Tiêu đề"
            value={form.social.title}
            maxLength={80}
            onChange={(title) => setSocial({ title })}
          />
        </div>
        <TextField
          label="Đoạn mô tả"
          value={form.social.body}
          maxLength={200}
          onChange={(body) => setSocial({ body })}
        />
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Hashtag của thương hiệu (không bắt buộc)"
            value={form.social.hashtag ?? ""}
            maxLength={40}
            onChange={(hashtag) => setSocial({ hashtag })}
          />
          <TextField
            label="Link trang mạng xã hội (không bắt buộc)"
            value={form.social.profile_url ?? ""}
            maxLength={300}
            onChange={(profile_url) => setSocial({ profile_url })}
          />
        </div>
        <Text size="small" className="text-ui-fg-subtle">
          Có hashtag thì trang chủ mời khách gắn thẻ để được xuất hiện; có link
          thì thêm nút dẫn tới trang của thương hiệu. Để trống cả hai nếu chưa
          có.
        </Text>
      </Section>

      <Section
        title="Trang Ưu đãi"
        hint="Phần đầu trang và các thẻ quyền lợi ở /offers."
      >
        <TextField
          label="Tiêu đề"
          value={form.offers.hero_title}
          maxLength={80}
          onChange={(hero_title) => setOffers({ hero_title })}
        />
        <TextField
          label="Mô tả"
          value={form.offers.hero_body}
          maxLength={300}
          multiline
          onChange={(hero_body) => setOffers({ hero_body })}
        />
        <Label size="small">Thẻ quyền lợi</Label>
        <ListEditor
          items={form.offers.benefits}
          onChange={(benefits) => setOffers({ benefits })}
          blank={{ title: "", body: "" }}
          min={1}
          max={6}
          addLabel="Thêm quyền lợi"
          renderItem={(benefit, update) => (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_2fr]">
              <TextField
                value={benefit.title}
                maxLength={60}
                onChange={(title) => update({ ...benefit, title })}
              />
              <TextField
                value={benefit.body}
                maxLength={200}
                onChange={(body) => update({ ...benefit, body })}
              />
            </div>
          )}
        />
      </Section>

      <Section title="Trang Giới thiệu" hint="Nội dung trang /about.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            label="Dòng nhỏ đầu trang"
            value={form.about.hero_eyebrow}
            maxLength={40}
            onChange={(hero_eyebrow) => setAbout({ hero_eyebrow })}
          />
          <TextField
            label="Tiêu đề đầu trang"
            value={form.about.hero_title}
            maxLength={80}
            onChange={(hero_title) => setAbout({ hero_title })}
          />
        </div>
        <TextField
          label="Đoạn mở đầu"
          value={form.about.hero_body}
          maxLength={600}
          multiline
          onChange={(hero_body) => setAbout({ hero_body })}
        />
        <TextField
          label="Tiêu đề phần câu chuyện"
          value={form.about.story_title}
          maxLength={80}
          onChange={(story_title) => setAbout({ story_title })}
        />
        <Label size="small">
          Các đoạn của câu chuyện (đoạn cuối được in đậm)
        </Label>
        <ListEditor
          items={form.about.story_paragraphs}
          onChange={(story_paragraphs) => setAbout({ story_paragraphs })}
          blank=""
          min={1}
          max={5}
          addLabel="Thêm đoạn"
          renderItem={(paragraph, update) => (
            <TextField
              value={paragraph}
              maxLength={800}
              multiline
              onChange={update}
            />
          )}
        />
        <Label size="small">Ba con số nổi bật</Label>
        <ListEditor
          items={form.about.stats}
          onChange={(stats) => setAbout({ stats })}
          blank={{ value: "", label: "" }}
          min={3}
          max={3}
          addLabel=""
          renderItem={(stat, update) => (
            <div className="grid grid-cols-2 gap-2">
              <TextField
                value={stat.value}
                maxLength={20}
                onChange={(value) => update({ ...stat, value })}
              />
              <TextField
                value={stat.label}
                maxLength={40}
                onChange={(label) => update({ ...stat, label })}
              />
            </div>
          )}
        />
        <TextField
          label="Tiêu đề phần giá trị"
          value={form.about.pillars_title}
          maxLength={80}
          onChange={(pillars_title) => setAbout({ pillars_title })}
        />
        <ListEditor
          items={form.about.pillars}
          onChange={(pillars) => setAbout({ pillars })}
          blank={{ title: "", body: "" }}
          min={4}
          max={4}
          addLabel=""
          renderItem={(pillar, update) => (
            <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_2fr]">
              <TextField
                value={pillar.title}
                maxLength={60}
                onChange={(title) => update({ ...pillar, title })}
              />
              <TextField
                value={pillar.body}
                maxLength={300}
                onChange={(body) => update({ ...pillar, body })}
              />
            </div>
          )}
        />
        <TextField
          label="Tiêu đề lời kêu gọi cuối trang"
          value={form.about.cta_title}
          maxLength={80}
          onChange={(cta_title) => setAbout({ cta_title })}
        />
        <TextField
          label="Mô tả lời kêu gọi"
          value={form.about.cta_body}
          maxLength={300}
          multiline
          onChange={(cta_body) => setAbout({ cta_body })}
        />
      </Section>
    </div>
  );
};

export const config = defineRouteConfig({
  label: "Nội dung cửa hàng",
  icon: DocumentText,
});

export default StoreContentPage;
