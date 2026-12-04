import { topicLabel } from '../../data/topicNames';
import { ChevronDown, Sprout } from 'lucide-react';
import { getTopicIcon } from './topicIcons';
import { SidebarWrapper, SidebarMenu, MobileSelectors, SelectField, GroupTitle, LevelList, TopicList, NavItem, Count } from './Sidebar.styled';

export const Sidebar = ({ topics, selectedTopic, selectedFolder, onSelectWords, getFolderCount = (topic, folder) => (folder.words || folder.questions || []).length }) => {
  const folders = selectedTopic?.folders || [];
  const isLevels = folders.some(folder => /^(Pre[- ]?A1|A1|A2|B1|B2|C1|C2)$/i.test(folder.name));
  const selectFolder = folder => { onSelectWords(folder.words || folder.questions || []); };
  const selectTopic = topic => {
    const folder = topic?.folders.find(item => item.name === selectedFolder?.name) || topic?.folders[0];
    if (folder) selectFolder(folder);
  };
  return (
    <SidebarWrapper aria-label="Dictionary navigation">
      <MobileSelectors>
        <SelectField>
          <select aria-label={isLevels ? 'Level' : 'Set'} value={selectedFolder?.name || ''} disabled={!folders.length}
            onChange={event => {
              const folder = folders.find(item => item.name === event.target.value);
              if (folder) selectFolder(folder);
            }}>
            {!folders.length && <option value="">No sets</option>}
            {folders.map(folder => <option key={folder.name} value={folder.name}>{folder.name}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </SelectField>
        <SelectField>
          <select aria-label="Topic" value={selectedTopic?.name || ''} disabled={!topics.length}
            onChange={event => selectTopic(topics.find(topic => topic.name === event.target.value))}>
            {!topics.length && <option value="">No topics</option>}
            {topics.map(topic => <option key={topic.name} value={topic.name}>{topicLabel(topic.name)}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </SelectField>
      </MobileSelectors>
      <SidebarMenu>
        <GroupTitle>{isLevels ? 'Levels' : 'Sets'}</GroupTitle>
        <LevelList aria-label="Levels and folders">
          {folders.map(folder => (
            <NavItem key={folder.name} type="button" aria-label={folder.name}
              aria-pressed={folder === selectedFolder} aria-current={folder === selectedFolder ? 'true' : undefined}
              onClick={() => selectFolder(folder)}>
              <Sprout size={17} strokeWidth={1.6} /><span>{folder.name}</span>
              <Count aria-hidden="true">{getFolderCount(selectedTopic, folder)}</Count>
            </NavItem>
          ))}
        </LevelList>
        <GroupTitle>Topics <span>{topics.length}</span></GroupTitle>
        <TopicList aria-label="Topics">
          {topics.map(topic => {
            const Icon = getTopicIcon(topic.name);
            return (
              <NavItem key={topic.name} type="button" aria-label={topicLabel(topic.name)} aria-pressed={topic === selectedTopic}
                onClick={() => selectTopic(topic)}>
                <Icon size={18} strokeWidth={1.6} /><span>{topicLabel(topic.name)}</span>
                <Count aria-hidden="true">{topic.folders.reduce((sum, folder) => sum + getFolderCount(topic, folder), 0)}</Count>
              </NavItem>
            );
          })}
        </TopicList>
      </SidebarMenu>
    </SidebarWrapper>
  );
};
