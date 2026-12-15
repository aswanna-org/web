import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getCourseDescriptionForLanguage,
  getCourseTitleForLanguage,
} from '../src/utils/educationFormat.ts';

test('selects the explicit title and description for each language', () => {
  const course = {
    title: 'Legacy course title',
    titleEn: 'English course title',
    titleSi: 'සිංහල පාඨමාලා නාමය',
    description: '<p>Legacy description</p>',
    descriptionEn: '<p>English description</p>',
    descriptionSi: '<p>සිංහල විස්තරය</p>',
  };

  assert.equal(getCourseTitleForLanguage(course, false), 'English course title');
  assert.equal(getCourseTitleForLanguage(course, true), 'සිංහල පාඨමාලා නාමය');
  assert.equal(getCourseDescriptionForLanguage(course, false), '<p>English description</p>');
  assert.equal(getCourseDescriptionForLanguage(course, true), '<p>සිංහල විස්තරය</p>');
});

test('falls back to legacy title and description when translations are missing', () => {
  const course = {
    title: 'Legacy course title',
    description: '<p>Legacy description</p>',
  };

  assert.equal(getCourseTitleForLanguage(course, false), 'Legacy course title');
  assert.equal(getCourseTitleForLanguage(course, true), 'Legacy course title');
  assert.equal(getCourseDescriptionForLanguage(course, false), '<p>Legacy description</p>');
  assert.equal(getCourseDescriptionForLanguage(course, true), '<p>Legacy description</p>');
});

test('preserves legacy combined-title formatting when no translation is stored', () => {
  const course = { title: 'English title - සිංහල නාමය' };

  assert.equal(getCourseTitleForLanguage(course, false), 'English title');
  assert.equal(getCourseTitleForLanguage(course, true), 'සිංහල නාමය');
});
