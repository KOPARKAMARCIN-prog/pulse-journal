import { Habit } from '../types/journal';

export const DEFAULT_HABITS: Habit[] = [
  // Body & Movement
  { id: 'workout', labelPl: 'Trening', labelEn: 'Workout', emoji: '🏋️', category: 'body' },
  { id: 'walk', labelPl: 'Spacer na zewnątrz', labelEn: 'Outdoor walk', emoji: '🚶', category: 'body' },
  { id: 'hydration', labelPl: 'Dużo wody', labelEn: 'Well hydrated', emoji: '💧', category: 'body' },
  { id: 'healthy_meal', labelPl: 'Zdrowy posiłek', labelEn: 'Healthy food', emoji: '🥗', category: 'body' },

  // Mind & Recovery
  { id: 'meditation', labelPl: 'Medytacja / oddech', labelEn: 'Meditation', emoji: '🧘', category: 'mind' },
  { id: 'reading', labelPl: 'Czytanie', labelEn: 'Reading', emoji: '📚', category: 'mind' },
  { id: 'sunlight', labelPl: 'Poranne słońce', labelEn: 'Morning sunlight', emoji: '☀️', category: 'mind' },
  { id: 'digital_detox', labelPl: 'Wieczór bez telefonu', labelEn: 'Screen-free evening', emoji: '📵', category: 'mind' },

  // Social
  { id: 'friends_family', labelPl: 'Czas z bliskimi', labelEn: 'Friends & family', emoji: '🤝', category: 'social' },
  { id: 'date_fun', labelPl: 'Wyjście / rozrywka', labelEn: 'Fun outing', emoji: '🎉', category: 'social' },

  // Work & Focus
  { id: 'deep_work', labelPl: 'Praca głęboka', labelEn: 'Deep work', emoji: '🎯', category: 'work' },
  { id: 'creative', labelPl: 'Twórczy projekt', labelEn: 'Creative flow', emoji: '🎨', category: 'work' },

  // Triggers & Drains
  { id: 'late_caffeine', labelPl: 'Kofeina po 14:00', labelEn: 'Caffeine after 2pm', emoji: '☕', category: 'triggers' },
  { id: 'late_screen', labelPl: 'Ekran przed snem', labelEn: 'Late-night scrolling', emoji: '📱', category: 'triggers' },
  { id: 'work_stress', labelPl: 'Stres w pracy', labelEn: 'Work stress', emoji: '⚡', category: 'triggers' },
  { id: 'alcohol', labelPl: 'Alkohol', labelEn: 'Alcohol', emoji: '🍷', category: 'triggers' },
  { id: 'junk_food', labelPl: 'Fast food / cukier', labelEn: 'Heavy sugar / junk', emoji: '🍔', category: 'triggers' },
];
