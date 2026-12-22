import { defineRouteConfig } from "@medusajs/admin-sdk";
import { Photo } from "@medusajs/icons";
import { Container, Heading, Tabs, Text } from "@medusajs/ui";
import { useState } from "react";
import BannersPanel from "./banners-panel";
import CategoriesPanel from "./categories-panel";
import CollectionsPanel from "./collections-panel";
import SocialPanel from "./social-panel";

// Central image-customization hub: gathers every storefront cover-image surface
// (home banners, category covers, collection covers) into one tabbed page so an
// operator has a single place to manage imagery. Each tab is a self-contained
// panel that owns its own data + mutations.
const MediaManagerPage = () => {
  const [tab, setTab] = useState("banners");

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <Container className="mb-4 p-0">
        <div className="px-6 py-4">
          <Heading level="h2">Tuỳ chỉnh ảnh</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Quản lý ảnh Banner trang chủ, Danh mục, Bộ sưu tập và ảnh outfit
            từ mạng xã hội tại một nơi.
          </Text>
          <div className="mt-4">
            <Tabs.List>
              <Tabs.Trigger value="banners">Banner</Tabs.Trigger>
              <Tabs.Trigger value="categories">Danh mục</Tabs.Trigger>
              <Tabs.Trigger value="collections">Bộ sưu tập</Tabs.Trigger>
              <Tabs.Trigger value="social">Mạng xã hội</Tabs.Trigger>
            </Tabs.List>
          </div>
        </div>
      </Container>

      <Tabs.Content value="banners">
        <BannersPanel />
      </Tabs.Content>
      <Tabs.Content value="categories">
        <CategoriesPanel />
      </Tabs.Content>
      <Tabs.Content value="collections">
        <CollectionsPanel />
      </Tabs.Content>
      <Tabs.Content value="social">
        <SocialPanel />
      </Tabs.Content>
    </Tabs>
  );
};

export const config = defineRouteConfig({
  label: "Tuỳ chỉnh ảnh",
  icon: Photo,
});

export default MediaManagerPage;
