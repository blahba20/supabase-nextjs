"use client";
import React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import Document from "@tiptap/extension-document";
import Text from "@tiptap/extension-text";
import Paragraph from "@tiptap/extension-paragraph";
import NoEnter from "@/extension/noEnter";

const TitleEditor = ({ onChange }) => {
  const editor = useEditor({
    extensions: [Document, Text, Paragraph, NoEnter],
    content: "<p>Untitled</p>",
    editorProps: {
      attributes: {
        class:
          "w-full text-[2rem] leading-9 font-semibold outline-none border-none bg-transparent text-[#010d3e] overflow-hidden whitespace-nowrap truncate tracking-tighter",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor }) => {
      const text = editor.getText().trim();
      onChange?.(text);
    },
    immediatelyRender: false,
  });

  if (!editor) return null;

  return (
    <div className="w-full">
      <div className="border-b-2 border-gray-300 px-0 py-2 focus-within:border-gray-400">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};

export default TitleEditor;
