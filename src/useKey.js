import { useEffect } from "react";
export function useKey(key, callBack) {
  useEffect(
    function () {
      function handleEscapeEvent(e) {
        if (e.code.toLowerCase() === key.toLowerCase()) {
          callBack();
        }
      }
      document.addEventListener("keydown", handleEscapeEvent);

      return function () {
        document.removeEventListener("keydown", handleEscapeEvent);
      };
    },
    [callBack, key],
  );
}
