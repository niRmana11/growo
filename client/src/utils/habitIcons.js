import bookIcon from '../assets/icons/book.png';
import codeIcon from '../assets/icons/code.png';
import joggingIcon from '../assets/icons/jogging.png';
import heartIcon from '../assets/icons/heart.png';
import targetIcon from '../assets/icons/target.png';
import penIcon from '../assets/icons/pen.png';
import dumbbellIcon from '../assets/icons/dumbbell.png';
import rocketIcon from '../assets/icons/rocket.png';
import starIcon from '../assets/icons/star.png';
import paletteIcon from '../assets/icons/palette.png';
import smileIcon from '../assets/icons/smile.png';
import clockIcon from '../assets/icons/clock.png';

export const HABIT_ICONS = [
  { name: 'code', src: codeIcon, label: 'Coding', type: 'image' },
  { name: 'rocket', src: rocketIcon, label: 'Projects', type: 'image' },
  { name: 'book-open', src: bookIcon, label: 'Learning', type: 'image' },
  { name: 'target', src: targetIcon, label: 'Deep Work', type: 'image' },
  { name: 'pen-tool', src: penIcon, label: 'Writing & Career', type: 'image' },
  { name: 'clock', src: clockIcon, label: 'Time Focus', type: 'image' },
  { name: 'heart', src: heartIcon, label: 'Health', type: 'image' },
  { name: 'zap', src: joggingIcon, label: 'Cardio', type: 'image' },
  { name: 'dumbbell', src: dumbbellIcon, label: 'Strength', type: 'image' },
  { name: 'palette', src: paletteIcon, label: 'Design', type: 'image' },
  { name: 'star', src: starIcon, label: 'Milestone', type: 'image' },
  { name: 'smile', src: smileIcon, label: 'Recharge', type: 'image' },
];

// Get icon by name - returns object with name, src, label, and type
export const getHabitIcon = (iconName) => {
  return HABIT_ICONS.find((i) => i.name === iconName) || HABIT_ICONS[10]; // Default to star
};
