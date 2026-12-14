import { EmptyStateScreen } from "../../components/status";
export default function AcademicEmpty({ title, description, onReload }) {
  return (
    <EmptyStateScreen
      title=""
      description=""
      showFilters={false}
      className="[&>div:first-child]:hidden"
      emptyTitle={title}
      emptyDescription={description}
      primaryActionLabel="Về trang chính"
      onPrimaryAction={() => window.location.assign("/")}
      secondaryActionLabel="Tải lại"
      onReload={onReload}
    />
  );
}
