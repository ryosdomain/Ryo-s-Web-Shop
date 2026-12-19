"use client";
export default function SpinButton() {
  return (
    <button className="btn btn-o" onClick={() => { document.getElementById("home")?.scrollIntoView(); window.dispatchEvent(new Event("hero:spin")); }}>
      Spin the carousel
    </button>
  );
}
