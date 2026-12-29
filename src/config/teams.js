/** The four colour teams of the Program Sehat format. Ids are also used in data.json. */
export const TEAMS = ['kuning', 'merah', 'putih', 'hitam'];

/** Accent colour of each team on generated pictures, and the text colour that reads on it. */
export const TEAM_ACCENT = {
  kuning: '#ffd21f',
  merah: '#ff3344',
  putih: '#e9eef8',
  hitam: '#8d99b8',
};
export const TEAM_INK = { kuning: '#111', merah: '#fff', putih: '#111', hitam: '#0b0d14' };

export const crestPath = (key) => `assets/icons/${key}.png`;
