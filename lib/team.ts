// Tarjetas personales del equipo (/team/[member]). Solo datos: lo usan proxy.ts y el sitemap
// sin cargar componentes. Los textos traducibles (rol, descripción) viven en messages → Team.members.<slug>.
export const TEAM_SECTION = "team";

export const TEAM_MEMBERS = [
  {
    slug: "diego",
    name: "Diego Borigen",
    photoSrc: "/assets/images/team/diego-borigen-profile.png",
    email: "diego@thehipposoft.com",
    whatsapp: "+61414286242",
  },
  {
    slug: "juan",
    name: "Juan Borigen",
    photoSrc: "/assets/images/team/juan-borigen-profile.jpg",
    email: "juan@thehipposoft.com",
    whatsapp: "+5493875180018",
  },
  {
    slug: "majo",
    name: "María José Solis",
    photoSrc: "/assets/images/team/majo-solis-profile.jpg",
    email: "majo@thehipposoft.com",
    whatsapp: "+5493875811812",
  },
] as const;

export type TeamMember = (typeof TEAM_MEMBERS)[number];
export type TeamSlug = TeamMember["slug"];

export const TEAM_SLUGS: readonly string[] = TEAM_MEMBERS.map(({ slug }) => slug);

export const getTeamMember = (slug: string): TeamMember | undefined =>
  TEAM_MEMBERS.find((member) => member.slug === slug);
