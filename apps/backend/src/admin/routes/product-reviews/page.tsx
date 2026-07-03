import { defineRouteConfig } from "@medusajs/admin-sdk";
import { ChatBubbleLeftRight, Spinner } from "@medusajs/icons";
import {
  Badge,
  Button,
  Container,
  Heading,
  Select,
  Table,
  Text,
  toast,
} from "@medusajs/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { sdk } from "../../lib/sdk";

type ReviewStatus = "pending" | "approved" | "rejected";

type Review = {
  id: string;
  product_id: string;
  customer_name: string | null;
  rating: number;
  title: string | null;
  content: string | null;
  is_anonymous: boolean;
  status: ReviewStatus;
  created_at: string;
};

type ReviewsResponse = { reviews: Review[]; count: number };

const STATUS_BADGE: Record<ReviewStatus, { color: "green" | "orange" | "red"; label: string }> = {
  pending: { color: "orange", label: "Chờ duyệt" },
  approved: { color: "green", label: "Đã duyệt" },
  rejected: { color: "red", label: "Từ chối" },
};

const FILTERS: { value: string; label: string }[] = [
  { value: "pending", label: "Chờ duyệt" },
  { value: "approved", label: "Đã duyệt" },
  { value: "rejected", label: "Từ chối" },
  { value: "all", label: "Tất cả" },
];

const ProductReviewsPage = () => {
  const [status, setStatus] = useState<string>("pending");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<ReviewsResponse>({
    queryKey: ["admin-product-reviews", status],
    queryFn: () =>
      sdk.client.fetch(
        `/admin/product-reviews${status !== "all" ? `?status=${status}` : ""}`
      ),
  });

  const setReviewStatus = useMutation({
    mutationFn: ({ id, next }: { id: string; next: ReviewStatus }) =>
      sdk.client.fetch(`/admin/product-reviews/${id}/status`, {
        method: "POST",
        body: { status: next },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-product-reviews"] });
      toast.success("Đã cập nhật trạng thái đánh giá");
    },
    onError: () => {
      toast.error("Không thể cập nhật trạng thái");
    },
  });

  const reviews = data?.reviews ?? [];

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Đánh giá sản phẩm</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Duyệt hoặc từ chối đánh giá từ khách hàng. Chỉ đánh giá đã duyệt hiển
            thị trên storefront.
          </Text>
        </div>
        <div className="w-[180px]">
          <Select value={status} onValueChange={setStatus}>
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Content>
              {FILTERS.map((f) => (
                <Select.Item key={f.value} value={f.value}>
                  {f.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center px-6 py-10">
          <Spinner className="animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="px-6 py-10">
          <Text size="small" className="text-ui-fg-subtle">
            Không có đánh giá nào ở trạng thái này.
          </Text>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Khách hàng</Table.HeaderCell>
              <Table.HeaderCell>Điểm</Table.HeaderCell>
              <Table.HeaderCell>Nội dung</Table.HeaderCell>
              <Table.HeaderCell>Trạng thái</Table.HeaderCell>
              <Table.HeaderCell>Thao tác</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {reviews.map((review) => {
              const badge = STATUS_BADGE[review.status];
              return (
                <Table.Row key={review.id}>
                  <Table.Cell>
                    <Text size="small" weight="plus">
                      {review.is_anonymous
                        ? "Ẩn danh"
                        : review.customer_name || "Khách hàng"}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Text size="small">{"★".repeat(review.rating)}</Text>
                  </Table.Cell>
                  <Table.Cell className="max-w-[320px]">
                    <Text size="small" className="text-ui-fg-subtle truncate">
                      {review.content || "—"}
                    </Text>
                  </Table.Cell>
                  <Table.Cell>
                    <Badge color={badge.color} size="2xsmall">
                      {badge.label}
                    </Badge>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="flex gap-2">
                      {review.status !== "approved" && (
                        <Button
                          size="small"
                          variant="secondary"
                          disabled={setReviewStatus.isPending}
                          onClick={() =>
                            setReviewStatus.mutate({
                              id: review.id,
                              next: "approved",
                            })
                          }
                        >
                          Duyệt
                        </Button>
                      )}
                      {review.status !== "rejected" && (
                        <Button
                          size="small"
                          variant="danger"
                          disabled={setReviewStatus.isPending}
                          onClick={() =>
                            setReviewStatus.mutate({
                              id: review.id,
                              next: "rejected",
                            })
                          }
                        >
                          Từ chối
                        </Button>
                      )}
                    </div>
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table>
      )}
    </Container>
  );
};

export const config = defineRouteConfig({
  label: "Đánh giá sản phẩm",
  icon: ChatBubbleLeftRight,
});

export default ProductReviewsPage;
