import { Cards } from "../Cards";
import { pl_words } from "../Cards/utils/enums";

export const DictionaryPl= () => {
 

  return (
    <>
     <div>Dictionary</div>
    <Cards words={pl_words}/>
    </>
  
  );
};