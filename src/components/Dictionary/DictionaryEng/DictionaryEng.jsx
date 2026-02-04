// import { useState } from "react";
import { eng_words } from "../Cards/utils/enums";
import { Cards } from "../Cards";

export const DictionaryEng= () => {
 

  return (
    <>
     <div>Dictionary</div>
    <Cards words={eng_words}/>
    </>
  
  );
};