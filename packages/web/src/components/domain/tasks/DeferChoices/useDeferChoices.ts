import { addDays } from '@starter/core';
import { useState } from 'react';

const WEEK = 7;
const MONTH = 30;

export function useDeferChoices(today: string, defer: (until: string) => void) {
  const [date, setDate] = useState('');
  const choices = [
    { label: 'Tomorrow', until: addDays(today, 1) },
    { label: 'In a week', until: addDays(today, WEEK) },
    { label: 'In a month', until: addDays(today, MONTH) },
  ];
  const submit = () => {
    if (date > today) {
      defer(date);
    }
  };
  return { date, setDate, choices, submit };
}
