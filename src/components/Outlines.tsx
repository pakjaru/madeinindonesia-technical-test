"use client";
import { Outlines, type OutlinesProps } from "@react-three/drei";

export function ModelOutlines(props: OutlinesProps) {
  return (
    <Outlines
      thickness={0.8}
      color="#ffffff"
      screenspace
      transparent
      opacity={0.8}
      {...props}
    />
  );
}
