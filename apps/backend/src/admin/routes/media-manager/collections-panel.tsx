import { Photo, PencilSquare, Spinner } from "@medusajs/icons";
import {
  Button,
  Container,
  FocusModal,
  Heading,
  IconButton,
  Label,
  Table,
  Text,
  toast,
} from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { sdk } from "../../lib/sdk";

// Medusa collections have no native image field — the storefront cover lives in
// `metadata.thumbnail` (same convention as categories). This panel lists every
// collection and lets an operator upload/replace that cover image. Collections
// themselves are still created/edited on the native Collections page; here we
// only manage the image.
type Collection = {
  id: string;
  title: string;
  handle: string;
  metadata: Record<string, unknown> | null;
};

type CollectionsResponse = { collections: Collection[]; count: number };

const thumbOf = (metadata: Record<string, unknown> | null): string =>
  metadata && typeof metadata.thumbnail === "string" ? metadata.thumbnail : "";

const CollectionsPanel = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Collection | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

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

  const save = useMutation({
    mutationFn: () => {
      if (!editing) {
        throw new Error("Không có bộ sưu tập đang chọn");
      }
      return sdk.admin.productCollection.update(editing.id, {
        metadata: { ...(editing.metadata ?? {}), thumbnail: imageUrl || null },
      });
    },
    onSuccess: () => {
      invalidate();
      toast.success("Đã cập nhật ảnh bộ sưu tập");
      setEditing(null);
    },
    onError: (e: unknown) =>
      toast.error(e instanceof Error ? e.message : "Không thể lưu ảnh"),
  });

  const openEdit = (c: Collection) => {
    setEditing(c);
    setImageUrl(thumbOf(c.metadata));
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
      setImageUrl(`${window.location.origin}${parsed.pathname}${parsed.search}`);
      toast.success("Đã tải ảnh lên");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Tải ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Ảnh bộ sưu tập</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Ảnh bìa hiển thị trên storefront (trang chủ, trang bộ sưu tập). Bộ sưu
            tập được tạo ở trang Collections gốc.
          </Text>
        </div>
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
              <Table.HeaderCell>Handle</Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {collections.map((c) => {
              const thumb = thumbOf(c.metadata);
              return (
                <Table.Row key={c.id}>
                  <Table.Cell>
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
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
                    <span className="font-medium text-ui-fg-base">
                      {c.title}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="text-ui-fg-subtle text-xs">/{c.handle}</span>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center justify-end">
                      <IconButton
                        size="small"
                        variant="transparent"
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

      {/* Edit-image modal */}
      <FocusModal
        open={!!editing}
        onOpenChange={(v) => !v && setEditing(null)}
      >
        <FocusModal.Content>
          <FocusModal.Header>
            <Button
              variant="primary"
              disabled={save.isPending || uploading}
              onClick={() => save.mutate()}
            >
              {save.isPending ? "Đang lưu…" : "Lưu"}
            </Button>
          </FocusModal.Header>
          <FocusModal.Body className="flex flex-col items-center overflow-y-auto py-8">
            <div className="flex w-full max-w-lg flex-col gap-4">
              <Heading level="h2">Ảnh bìa — {editing?.title}</Heading>
              <div className="flex flex-col gap-2">
                <Label size="small">Ảnh bìa</Label>
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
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
                  {imageUrl && (
                    <Button variant="transparent" onClick={() => setImageUrl("")}>
                      Xoá ảnh
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </FocusModal.Body>
        </FocusModal.Content>
      </FocusModal>
    </Container>
  );
};

export default CollectionsPanel;
