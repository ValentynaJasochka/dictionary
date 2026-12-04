import { languageSettings } from '../../config/languages';
import { useId, useRef, useState } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import { Lesson, LessonHeader, LessonSection, Pattern, Phrase, Practice, Options, Feedback, PracticeButton, CategorySelect } from './GrammarCard.styled';

export { CategorySelect };

export const GrammarCard = ({ entry, lessonRef }) => {
  const { grammar } = entry;
  const exercise = grammar.exercise;
  const [choice, setChoice] = useState('');
  const [checked, setChecked] = useState(false);
  const questionRef = useRef(null);
  const id = useId();
  const correct = choice === exercise.answer;
  return (
    <Lesson ref={lessonRef} tabIndex={-1} aria-labelledby={`${id}-title`}>
      <LessonHeader>
        <span><BookOpen size={16} aria-hidden="true" />{grammar.category}</span>
        <h2 id={`${id}-title`}>{grammar.title}</h2>
        <p lang={languageSettings.translationLanguage}>{grammar.rule}</p>
      </LessonHeader>
      <LessonSection aria-label="Pattern and example">
        <h3>Pattern</h3>
        <Pattern>{grammar.pattern}</Pattern>
        <h3>Phrase</h3>
        <Phrase lang="en">{grammar.phrase}</Phrase>
        <p lang="en">{entry.sentence}</p>
        <p lang={languageSettings.translationLanguage} className="translation">{entry.sentence_translate}</p>
      </LessonSection>
      <Practice data-learning-controls onSubmit={event => { event.preventDefault(); if (choice) setChecked(true); }}>
        <h3>Try it yourself</h3>
        <fieldset disabled={checked}>
          <legend ref={questionRef} tabIndex={-1}>{exercise.prompt}</legend>
          <Options>
            {exercise.options.map(option => <label key={option} data-selected={choice === option}>
              <input type="radio" name={`${id}-answer`} value={option} checked={choice === option}
                onChange={() => setChoice(option)} />
              <span>{option}</span>
            </label>)}
          </Options>
        </fieldset>
        {!checked ? <PracticeButton type="submit" disabled={!choice}>Check answer</PracticeButton> : <>
          <Feedback role="status" $correct={correct}>
            <strong>{correct ? <><CheckCircle2 size={17} aria-hidden="true" />Correct!</> : `Not quite. The correct answer is: ${exercise.answer}`}</strong>
            <p lang={languageSettings.translationLanguage}>{exercise.explanation}</p>
          </Feedback>
          <PracticeButton type="button" onClick={() => {
            setChecked(false); setChoice(''); questionRef.current?.focus();
          }}>Try again</PracticeButton>
        </>}
      </Practice>
      <a href={grammar.source} target="_blank" rel="noreferrer">Read more ↗</a>
    </Lesson>
  );
};
