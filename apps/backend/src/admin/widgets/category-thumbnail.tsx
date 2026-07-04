import { defineWidgetConfig } from "@medusajs/admin-sdk";
import { DetailWidgetProps, HttpTypes } from "@medusajs/types";
import { Button, Container, Heading, Input, Label, Text, toast } from "@medusajs/ui";
import { Photo } from "@medusajs/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { sdk } from "../lib/sdk";

// Category detail widget: Medusa product categories have no native image field,
// so the storefront cover lives in `metadata.thumbnail` (same convention as
// collections). This lets an operator set the category's display **name** and
// upload a **cover image** from one place. The storefront CategoryTiles prefers
// this image over the auto-derived product thumbnail.
const CategoryThumbnailWidget = ({
  data,
}: DetailWidgetProps<HttpTypes.AdminProductCategory>) => {
  const metadata = (data.metadata ?? {}) as Record<string, unknown>;
  const initialThumb =
    typeof metadata.thumbnail === "string" ? metadata.thumbnail : "";

  const [name, setName] = useState(data.name ?? "");
  const [thumbnail, setThumbnail] = useState(initialThumb);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: () =>
      sdk.admin.productCategory.update(data.id, {
        name: name.trim() || data.name,
        metadata: { ...metadata, thumbnail },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product_category", data.id] });
      queryClient.invalidateQueries({ queryKey: ["product_categories"] });
      toast.success("Đã lưu danh mục");
    },
    onError: () => toast.error("Không thể lưu danh mục"),
  });

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const res = await sdk.admin.upload.create({ files: [file] });
      const raw = res.files?.[0]?.url;
      if (!raw) {
        throw new Error("Upload không trả về URL");
      }
      // Normalise to the admin (= backend) origin so the URL is always
      // reachable regardless of the file provider's configured backend_url.
      const parsed = new URL(raw, window.location.origin);
      setThumbnail(`${window.location.origin}${parsed.pathname}${parsed.search}`);
      toast.success("Đã tải ảnh lên");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tải ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  const dirty = name.trim() !== (data.name ?? "") || thumbnail !== initialThumb;

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Ảnh & tên hiển thị</Heading>
      </div>
      <div className="flex flex-col gap-4 px-6 py-4">
        <Text size="small" className="text-ui-fg-subtle">
          Ảnh bìa hiển thị trên storefront (ô danh mục ở trang chủ) và tên hiển
          thị của danh mục.
        </Text>

        <div className="flex flex-col gap-1.5">
          <Label size="small">Tên danh mục</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="flex flex-col gap-2">
          <Label size="small">Ảnh bìa</Label>
          {thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnail}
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
            {thumbnail && (
              <Button variant="transparent" onClick={() => setThumbnail("")}>
                Xoá ảnh
              </Button>
            )}
          </div>
        </div>

        <div>
          <Button
            variant="primary"
            disabled={save.isPending || !dirty}
            onClick={() => save.mutate()}
          >
            Lưu
          </Button>
        </div>
      </div>
    </Container>
  );
};

export const config = defineWidgetConfig({
  zone: "product_category.details.side.after",
});

export default CategoryThumbnailWidget;
