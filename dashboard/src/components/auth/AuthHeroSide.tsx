"use client";

import Image from "next/image";
import React from "react";

export default function AuthHeroSide() {
  return (
    <div className="hidden lg:flex lg:w-1/2 sticky top-0 h-screen flex-shrink-0 relative flex-col justify-end p-12 lg:p-16 xl:p-20 overflow-hidden bg-[#1F0B43]">
      {/* Background Image - Centered on modern architectural buildings & patio */}
      <Image
        src="/images/onbording.jpg"
        alt="Property Operations"
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover"
        style={{ objectPosition: "65% center" }}
        priority
        quality={90}
      />

      {/* Purple overlay runs left to right: dense over the first third, then fades out so the rest of the photo stays clear */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, rgba(31, 11, 67, 0.92) 0%, rgba(31, 11, 67, 0.78) 33%, rgba(31, 11, 67, 0.35) 48%, rgba(31, 11, 67, 0) 62%)",
        }}
      />
      {/* Light bottom scrim so the part of the headline past the first third stays readable */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
        style={{
          background:
            "linear-gradient(0deg, rgba(31, 11, 67, 0.55) 0%, rgba(31, 11, 67, 0.2) 45%, rgba(31, 11, 67, 0) 100%)",
        }}
      />

      {/* Hero Content */}
      <div className="relative z-10 max-w-xl pb-2">
        <h2 className="text-4xl lg:text-5xl xl:text-[50px] font-extrabold text-white tracking-tight leading-[1.12]">
          Property Operations.
        </h2>
        <h2 className="text-4xl lg:text-5xl xl:text-[50px] font-extrabold text-[#F5B515] tracking-tight leading-[1.12] mt-1">
          Automated.
        </h2>

        {/* Accent Yellow Bar */}
        <div className="w-14 h-1.5 bg-[#F5B515] rounded-full my-5" />

        {/* Subtitles */}
        <p className="text-lg lg:text-xl font-medium text-white/95">
          Keep your software.
        </p>
        <p className="text-base lg:text-lg font-normal text-gray-200 mt-1">
          Add the tools, the team, the platform.
        </p>
      </div>
    </div>
  );
}
