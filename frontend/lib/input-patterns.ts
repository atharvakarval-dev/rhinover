export const PHONE = /^(?=(?:\D*\d){7,15}\D*$)\+?[\d(][\d ().-]*\d$/;
export const DOMAIN = /^(?=.{1,253}$)(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i;
export const WEBSITE = new RegExp('^(?:https?://)?' + DOMAIN.source.slice(1,-1).replace('(?=.{1,253}$)', '') + '(?:[/?#][^\\s]*)?$', 'i');
export const TEAM_SIZE = /^[1-9]\d{0,6}(?:\+|\s*-\s*[1-9]\d{0,6})?$/;
