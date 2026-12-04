import { topicLabel } from '../../data/topicNames';
import { useEffect, useState } from "react";
import { Topic, Folder } from "./Sidebar.styled";
import { FolderIcon, ListIcon } from "../Icons/Icons";

export const SidebarItem = ({ topic, selected, selectedFolder, onSelectWords }) => {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (selected) setOpen(true); }, [selected]);

  return (
    <div>
      <Topic onClick={() => setOpen(!open)} aria-expanded={open}>
        <FolderIcon />
        {topicLabel(topic.name)}
      </Topic>

      {open &&
        topic.folders.map((folder) => (
          <Folder key={folder.name} aria-current={folder === selectedFolder ? "true" : undefined} onClick={() => onSelectWords(folder.words || folder.questions)}>
             <ListIcon />
            {folder.name}
          </Folder>
        ))}
    </div>
  );
};
