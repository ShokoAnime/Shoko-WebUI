// Shared by the header and the rows so they stay aligned. Provider, Chapt. and C-less need a wide screen.
const linkTableColumns = {
  series:
    'grid items-center gap-x-2 px-2 grid-cols-[1.5rem_minmax(0,3fr)_6.5rem_minmax(0,1.5fr)_2.5rem_4rem_6rem_3rem_minmax(0,1.5fr)] 2xl:grid-cols-[1.5rem_minmax(0,3fr)_6.5rem_minmax(0,1.5fr)_2.5rem_4rem_7rem_3.5rem_3.5rem_6rem_3rem_minmax(0,1.5fr)]',
  filename:
    'grid items-center gap-x-2 px-2 grid-cols-[1.5rem_minmax(0,3fr)_6.5rem_minmax(0,1.5fr)_3rem_minmax(0,1.5fr)_2.5rem_4rem_6rem_3rem_minmax(0,1.5fr)] 2xl:grid-cols-[1.5rem_minmax(0,3fr)_6.5rem_minmax(0,1.5fr)_3rem_minmax(0,1.5fr)_2.5rem_4rem_7rem_3.5rem_3.5rem_6rem_3rem_minmax(0,1.5fr)]',
} as const;

export const wideScreenOnly = 'hidden 2xl:block';

export default linkTableColumns;
