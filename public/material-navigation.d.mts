export type MaterialId = 'websites' | 'components' | 'motions' | 'audio' | 'pages' | 'fonts' | 'styles';
export const materialNavigation: readonly {
  id: MaterialId;
  view: 'all' | 'components' | 'motions' | 'sounds' | 'pages' | 'fonts' | 'styles';
  icon: string;
  zh: string;
  en: string;
}[];
