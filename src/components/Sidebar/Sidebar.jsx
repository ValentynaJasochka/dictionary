import { SidebarWrapper } from "./Sidebar.styled";
import { SidebarItem } from "./SidebarItem";

export const Sidebar = ({ topics, onSelectWords }) => {
  return (
    <SidebarWrapper>
      {topics.map(topic => (
        <SidebarItem
          key={topic.name}
          topic={topic}
          onSelectWords={onSelectWords}
        />
      ))}
    </SidebarWrapper>
  );
};
