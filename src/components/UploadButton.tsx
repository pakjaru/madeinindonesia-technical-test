"use client";
import { useRef } from "react";
import { useModelStore } from "@/stores/useModelStore";

export function UploadButton() {
  const addFiles = useModelStore((s) => s.addFiles);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        onClick={() => inputRef.current?.click()}
        className="rounded bg-neutral-100 px-3 py-1.5 text-sm font-medium text-neutral-900 hover:bg-white"
      >
        Upload models
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".stl"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(Array.from(e.target.files));
          e.target.value = ""; // let the same files be re-selected later
        }}
      />
    </>
  );
}
