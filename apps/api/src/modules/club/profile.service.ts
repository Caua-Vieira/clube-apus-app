import type { About, AboutInput } from '@apus/shared';

import { AppDataSource } from '../../database/data-source';
import { ClubProfile } from '../../entities/ClubProfile';
import * as media from '../media/media.service';

const PROFILE_ID = 1;

const repo = () => AppDataSource.getRepository(ClubProfile);

// Antes da primeira edição não existe linha; devolve o perfil vazio.
export async function getProfile(): Promise<ClubProfile> {
  return (
    (await repo().findOneBy({ id: PROFILE_ID })) ??
    repo().create({
      id: PROFILE_ID,
      parentsGroupUrl: null,
      foundedYear: null,
      history: '',
      lastYear: '',
      aboutPhotoIds: [],
    })
  );
}

export async function getAbout(): Promise<About> {
  const { foundedYear, history, lastYear, aboutPhotoIds } = await getProfile();
  return { foundedYear, history, lastYear, photoIds: aboutPhotoIds };
}

export async function updateAbout(input: AboutInput): Promise<About> {
  await media.assertExist(input.photoIds);
  const profile = await getProfile();
  const removedPhotos = profile.aboutPhotoIds.filter((id) => !input.photoIds.includes(id));

  Object.assign(profile, {
    foundedYear: input.foundedYear,
    history: input.history,
    lastYear: input.lastYear,
    aboutPhotoIds: input.photoIds,
  });
  await repo().save(profile);
  await media.removeMany(removedPhotos);
  return getAbout();
}

export async function setParentsGroupUrl(url: string | null): Promise<void> {
  const profile = await getProfile();
  profile.parentsGroupUrl = url;
  await repo().save(profile);
}
