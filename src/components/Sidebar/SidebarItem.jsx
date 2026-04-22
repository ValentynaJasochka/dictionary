import { useState } from "react";
import { Topic, Folder } from "./Sidebar.styled";
import { FolderIcon, ListIcon } from "../Icons/Icons";

export const SidebarItem = ({ topic, onSelectWords }) => {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <Topic onClick={() => setOpen(!open)}>
        <FolderIcon />
        {topic.name}
      </Topic>

      {open &&
        topic.folders.map((folder) => (
          <Folder key={folder.name} onClick={() => onSelectWords(folder.words || folder.questions)}>
             <ListIcon />
            {folder.name}
          </Folder>
        ))}
    </div>
  );
};
