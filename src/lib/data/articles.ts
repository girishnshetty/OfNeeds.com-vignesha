import planningGuides from './planning-guides.json';
import { photography } from './photography';

export const articles = planningGuides.map(guide => ({
 ...guide,
 type: guide.type === 'BlogPosting' ? 'BlogPosting' as const : 'Article' as const,
 image: guide.image ?? photography.apparel
}));
