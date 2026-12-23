// Explicit local icon avoids the browser's implicit /favicon.ico request.
// The offline content policy deliberately permits only embedded images.
const badge='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">'+
  '<rect fill="#151815" width="64" height="64" rx="12"/>'+
  '<circle cx="32" cy="32" r="27" fill="none" stroke="#f0b653" stroke-width="3"/>'+
  '<path fill="#ffc368" d="M32 5l6.5 19.3H59L42.5 36.5l6.2 19.2L32 43.8 15.3 55.7l6.2-19.2L5 24.3h20.5z"/>'+
  '<path fill="#b07532" d="M32 5v27l6.5-7.7zM59 24.3L32 32l10.5 4.5zM48.7 55.7L32 32v11.8zM15.3 55.7L32 32l-10.5 4.5zM5 24.3L32 32l-6.5-7.7z"/></svg>';
export const tabIcon='<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'+encodeURIComponent(badge)+'">';
