import { useState, useEffect } from "react";
import {
  CardWrapper,
  Card,
  CardInner,
  CardFront,
  CardBack,
  NavButtons,
  Button,
  Word,
  Sentence,
  Label
} from "./Cards.styled";

export const Cards = ({ words, mode }) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [words]);

  const current = words[index] || {};
  const isQuiz = mode === "quiz";

  const handleNext = () => {
    setFlipped(false);
    if (index < words.length - 1) setIndex(index + 1);
  };

  const handlePrev = () => {
    setFlipped(false);
    if (index > 0) setIndex(index - 1);
  };
const renderWithBreaks = (text) => {
  return text.split(/<br\s*\/?>/).map((part, i) => (
    <span key={i}>
      {part}
      <br />
    </span>
  ));
};
  return (
    <CardWrapper>
      <Card onClick={() => setFlipped(!flipped)} quiz={isQuiz}>
        <CardInner flipped={flipped}>
          <CardFront>
            {isQuiz ? (
              <>
                <Word>{current.question}</Word>
                <Sentence>{renderWithBreaks(current["clever answer"])}</Sentence>
              </>
            ) : (
              <>
                <Word>{current.word}</Word>
                <Sentence>{current.sentence}</Sentence>
              </>
            )}
          </CardFront>

          <CardBack>
            {isQuiz ? (
              <>
                <Label>My answer</Label>
                <Sentence>{renderWithBreaks(current["my answer"])}</Sentence>
              </>
            ) : (
              <>
                <Word>{current.translate}</Word>
                <Sentence>{current.sentence_translate}</Sentence>
              </>
            )}
          </CardBack>
        </CardInner>
      </Card>

      <NavButtons>
        <Button onClick={handlePrev} disabled={index === 0}>
          ◀
        </Button>
        <span>
          {index + 1} / {words.length}
        </span>
        <Button onClick={handleNext} disabled={index === words.length - 1}>
          ▶
        </Button>
      </NavButtons>
    </CardWrapper>
  );
};
