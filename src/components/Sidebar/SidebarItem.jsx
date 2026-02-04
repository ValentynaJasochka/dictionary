import { useState } from "react";
import { Topic, Folder } from "./Sidebar.styled";

export const SidebarItem = ({ topic, onSelectWords }) => {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Topic onClick={() => setOpen(!open)}>
        {open ? "▾" : "▸"} {topic.name}
      </Topic>

      {open &&
        topic.folders.map(folder => (
          <Folder
            key={folder.name}
            onClick={() => onSelectWords(folder.words)}
          >
            {folder.name}
          </Folder>
        ))}
    </div>
  );
};
