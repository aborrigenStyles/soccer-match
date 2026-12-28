const paths = {
  ball: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5 3.8 2.8-1.5 4.4H9.7l-1.5-4.4L12 8Zm0-5v5m8.5 1.2-4.7 1.6m1.6 7.6-3.1-3.2m-7.7 3.2 3.1-3.2M3.5 9.2l4.7 1.6",
  calendar: "M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7",
  plus: "M12 5v14M5 12h14",
  chat: "M4 5h16v11H11l-5 4v-4H4z",
  shirt: "M8.5 4 3 7l2 4.5 2-1V20h10v-9.5l2 1L21 7l-5.500-3a3.500 3.500 0 0 1-7 0Z",
  pin: "M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21Zm0-9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z",
  back: "M15 5l-7 7 7 7",
  send: "M4 12 20 4l-4.500 16-4-6.500L4 12Zm7.500 1.500L20 4",
  share: "M12 15V4M8 7.500 12 3.500l4 4M5 12v8h14v-8",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.500 10 17.500 19.500 7",
};
export type IconName = keyof typeof paths;
export const Icon = ({ name, size = 22 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);
