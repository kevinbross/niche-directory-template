// ── Content generation utilities ────────────────────────────────────────────
// Pure functions that generate data-driven description copy for directory pages.
// No DB calls — they receive data as arguments.
//
// TODO: Replace the generic "service" text with your niche-specific copy

import { SITE_NAME, SERVICE_TYPE } from './config';

function joinServices(services: string[]): string {
  if (services.length === 0) return '';
  if (services.length === 1) return services[0];
  if (services.length === 2) return `${services[0]} and ${services[1]}`;
  return `${services.slice(0, -1).join(', ')}, and ${services[services.length - 1]}`;
}

// ── State descriptions ─────────────────────────────────────────────────────

interface StateDescriptionData {
  stateName: string;
  totalPros: number;
  cityCount: number;
  topServices: string[];
}

export function generateStateDescription(data: StateDescriptionData): string {
  const { stateName, totalPros, cityCount, topServices } = data;
  const servicesList = joinServices(topServices);

  if (totalPros > 50) {
    const servicesSentence = topServices.length > 0
      ? ` The most requested services include ${servicesList}.`
      : '';
    return `${stateName} is home to ${totalPros} verified ${SERVICE_TYPE} professionals across ${cityCount} cities.${servicesSentence} Whether you need routine maintenance or emergency repair, ${SITE_NAME} helps you find certified professionals in your area with verified credentials.`;
  }

  if (totalPros > 10) {
    const servicesSentence = topServices.length > 0
      ? ` Local homeowners most commonly seek ${servicesList}.`
      : '';
    return `${SITE_NAME} lists ${totalPros} verified ${SERVICE_TYPE} professionals serving ${cityCount} communities in ${stateName}.${servicesSentence} Every listed professional's credentials are checked against industry databases — so you can compare options with confidence.`;
  }

  const cityWord = cityCount === 1 ? 'city' : 'cities';
  return `We're growing our network of verified ${SERVICE_TYPE} professionals in ${stateName}. Currently ${totalPros} certified pros serve ${cityCount} ${cityWord} in the state. As our directory expands, we continue verifying credentials for every professional listed.`;
}

// ── City descriptions ──────────────────────────────────────────────────────

interface CityDescriptionData {
  cityName: string;
  stateAbbreviation: string;
  stateName: string;
  totalPros: number;
  topServices: string[];
}

export function generateCityDescription(data: CityDescriptionData): string {
  const { cityName, stateAbbreviation, totalPros, topServices } = data;
  const servicesList = topServices.length > 0
    ? joinServices(topServices)
    : `${SERVICE_TYPE} services`;

  if (totalPros > 20) {
    return `${cityName}, ${stateAbbreviation} has ${totalPros} verified ${SERVICE_TYPE} professionals ready to help. Popular services in the area include ${servicesList}. Each professional on ${SITE_NAME} has been credential-checked — browse listings below to compare certifications, services, and request free quotes.`;
  }

  if (totalPros > 5) {
    return `Find ${totalPros} verified ${SERVICE_TYPE} professionals in ${cityName}, ${stateAbbreviation}. Local homeowners rely on ${SITE_NAME} to find pros who specialize in ${servicesList}. Every listing includes verified credentials so you can hire with confidence.`;
  }

  if (totalPros === 0) {
    return `${SITE_NAME} is building its network of verified ${SERVICE_TYPE} professionals in ${cityName}, ${stateAbbreviation}. Check nearby cities for available pros.`;
  }

  const proWord = totalPros === 1 ? 'professional' : 'professionals';
  return `${SITE_NAME} is building its network of verified ${SERVICE_TYPE} professionals in ${cityName}, ${stateAbbreviation}. Browse the ${totalPros} listed ${proWord} below — all credentials verified.`;
}
