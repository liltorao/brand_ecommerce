import { defineRouteConfig } from "@medusajs/admin-sdk";
import { Envelope, ArrowDownTray, Spinner } from "@medusajs/icons";
import { Button, Container, Heading, Table, Text } from "@medusajs/ui";
import { useQuery } from "@tanstack/react-query";
import { sdk } from "../../lib/sdk";

type Subscriber = {
  id: string;
  email: string;
  source: string | null;
  created_at: string;
};

type SubscribersResponse = { subscribers: Subscriber[]; count: number };

const HomeNewsletterPage = () => {
  const { data, isLoading } = useQuery<SubscribersResponse>({
    queryKey: ["admin-newsletter-subscribers"],
    queryFn: () => sdk.client.fetch("/admin/newsletter-subscribers"),
  });

  const subscribers = data?.subscribers ?? [];

  // Client-side CSV export so the merchant can drop the list into an email tool.
  const exportCsv = () => {
    const rows = [
      ["email", "source", "created_at"],
      ...subscribers.map((s) => [s.email, s.source ?? "", s.created_at]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "newsletter-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading level="h2">Đăng ký nhận tin</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            {data ? `${data.count} email đã đăng ký` : "Danh sách email đăng ký nhận ưu đãi."}
          </Text>
        </div>
        <Button
          variant="secondary"
          disabled={!subscribers.length}
          onClick={exportCsv}
        >
          <ArrowDownTray /> Xuất CSV
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Spinner className="animate-spin" />
        </div>
      ) : subscribers.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <Text className="text-ui-fg-subtle">Chưa có ai đăng ký.</Text>
        </div>
      ) : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Email</Table.HeaderCell>
              <Table.HeaderCell>Nguồn</Table.HeaderCell>
              <Table.HeaderCell>Ngày đăng ký</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {subscribers.map((s) => (
              <Table.Row key={s.id}>
                <Table.Cell className="font-medium text-ui-fg-base">
                  {s.email}
                </Table.Cell>
                <Table.Cell>
                  <span className="text-ui-fg-subtle">{s.source ?? "—"}</span>
                </Table.Cell>
                <Table.Cell>
                  <span className="text-ui-fg-subtle">
                    {new Date(s.created_at).toLocaleString("vi-VN")}
                  </span>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
    </Container>
  );
};

export const config = defineRouteConfig({
  label: "Đăng ký nhận tin",
  icon: Envelope,
});

export default HomeNewsletterPage;
