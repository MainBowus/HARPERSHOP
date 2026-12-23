"use client";
import { useState } from "react";

export function MinecraftSkin({ uuid, name }: { uuid: string; name: string }) {
  const [showHead, setShowHead] = useState(false);
  const id = encodeURIComponent(uuid);
  return (
    <div className="relative grid h-64 w-full place-items-center overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_45%,rgb(139_92_246/.18),transparent_65%),linear-gradient(180deg,rgb(255_255_255/.035),transparent)]">
      <div aria-hidden="true" className="absolute inset-x-8 bottom-7 h-5 rounded-full bg-accent/10 blur-xl" />
      {/* The skin is served by mc-heads, also used for the account avatar in the site menu. */}
      <img
        src={showHead ? `https://mc-heads.net/avatar/${id}/120` : `https://mc-heads.net/body/${id}/200`}
        alt={showHead ? `หัวตัวละคร Minecraft ของ ${name}` : `สกินตัวละคร Minecraft ของ ${name}`}
        width={showHead ? 120 : 200}
        height={showHead ? 120 : 250}
        referrerPolicy="no-referrer"
        className={`relative z-10 max-h-56 w-auto object-contain drop-shadow-[0_16px_28px_rgb(0_0_0/.45)] ${showHead ? "rounded-2xl" : ""}`}
        onError={() => setShowHead(true)}
      />
      <span className="absolute bottom-3 rounded-full border border-white/10 bg-bg/70 px-3 py-1 text-xs text-muted backdrop-blur">
        {showHead ? "Minecraft avatar" : "Minecraft skin"}
      </span>
    </div>
  );
}
