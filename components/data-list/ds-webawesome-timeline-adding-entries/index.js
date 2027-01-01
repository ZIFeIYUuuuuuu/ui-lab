import "../../_shared/system-stage.js";
import "@awesome.me/webawesome/dist/styles/webawesome.css";
import "@awesome.me/webawesome/dist/components/timeline/timeline.js";
import "@awesome.me/webawesome/dist/components/timeline-item/timeline-item.js";
import "@awesome.me/webawesome/dist/components/badge/badge.js";
import "@awesome.me/webawesome/dist/components/divider/divider.js";
import "@awesome.me/webawesome/dist/components/button/button.js";
{
const timelineNewest = document.getElementById('timeline-newest');
  const timelineNewestButton = document.getElementById('timeline-newest-advance');
  const timelineNewestPlays = [
    {
      score: '1–0',
      variant: 'warning',
      label: 'Yellow card',
      body: 'A late tackle in midfield. The referee has a word.',
    },
    {
      score: '1–1',
      variant: 'brand',
      label: 'Goal, City',
      body: 'A free kick curled over the wall and into the corner.',
    },
    { score: '1–1', variant: 'neutral', label: 'Full time', body: 'Honors even. Both sides will take the point.' },
  ];

  timelineNewestButton.addEventListener('click', () => {
    const next = timelineNewestPlays.shift();
    if (!next) return;

    const item = document.createElement('wa-timeline-item');
    item.variant = next.variant;
    item.innerHTML = `<wa-badge slot="opposite" appearance="outlined" pill>${next.score}</wa-badge><span class="wa-heading-m">${next.label}</span><p>${next.body}</p>`;
    timelineNewest.prepend(item);

    if (timelineNewestPlays.length === 0) timelineNewestButton.disabled = true;
  });
}
