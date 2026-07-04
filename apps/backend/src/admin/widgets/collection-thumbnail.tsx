import { defineWidgetConfig } from "@medusajs/admin-sdk";
import { DetailWidgetProps, HttpTypes } from "@medusajs/types";
import { Button, Container, Heading, Input, Text, toast } from "@medusajs/ui";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { sdk } from "../lib/sdk";

// Collection detail widget: Medusa collections have no native image field, so the
// storefront cover lives in `metadata.thumbnail`. This lets an operator set /
// preview that cover image URL (e.g. /hero/collection-basics.jpg) without editing
// raw metadata JSON. Storefront reads the same key (seed-collections-vn.ts).
const CollectionThumbnailWidget = ({
  data,
}: DetailWidgetProps<HttpTypes.AdminCollection>) => {
  const metadata = (data.metadata ?? {}) as Record<string, unknown>;
  const initial =
    typeof metadata.thumbnail === "string" ? metadata.thumbnail : "";
  const [thumbnail, setThumbnail] = useState(initial);
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: (value: string) =>
      sdk.admin.productCollection.update(data.id, {
        metadata: { ...metadata, thumbnail: value },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection", data.id] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      toast.success("Đã lưu ảnh bộ sưu tập");
    },
    onError: () => toast.error("Không thể lưu ảnh bộ sưu tập"),
  });

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Ảnh bộ sưu tập</Heading>
      </div>
      <div className="flex flex-col gap-4 px-6 py-4">
        <Text size="small" className="text-ui-fg-subtle">
          Ảnh bìa hiển thị trên storefront (mục "Bộ sưu tập"). Nhập đường dẫn ảnh,
          ví dụ <code>/hero/collection-basics.jpg</code>.
        </Text>

        {thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt="Xem trước ảnh bộ sưu tập"
            className="h-40 w-full rounded-lg object-cover"
          />
        ) : (
          <div className="flex h-40 w-full items-center justify-center rounded-lg bg-ui-bg-subtle">
            <Text size="small" className="text-ui-fg-muted">
              Chưa có ảnh
            </Text>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Input
            placeholder="/hero/collection-basics.jpg"
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
          />
          <Button
            variant="primary"
            disabled={save.isPending || thumbnail === initial}
            onClick={() => save.mutate(thumbnail)}
          >
            Lưu
          </Button>
        </div>
      </div>
    </Container>
  );
};

export const config = defineWidgetConfig({
  zone: "product_collection.details.side.after",
});

export default CollectionThumbnailWidget;
