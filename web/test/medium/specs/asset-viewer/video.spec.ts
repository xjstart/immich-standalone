import { Route } from '#lib/route.ts';
import { factory } from '#test/common/factories.ts';
import { expect, test } from '#test/medium/fixtures.ts';
import { AssetTypeEnum } from '@immich/sdk';

test.describe('video viewer', () => {
  test.describe('playback controls', () => {
    test.beforeEach(async ({ page, data, app }) => {
      const video = factory.asset({ type: AssetTypeEnum.Video, duration: 10_000, width: 1280, height: 720 });
      data.addAssets(video);
      await page.goto(Route.viewAsset({ id: video.id }));
      await expect.poll(() => app.viewer.isVideoPaused()).toBe(false);
      await app.viewer.video.evaluate((el: HTMLVideoElement) => {
        el.pause();
        el.loop = false;
      });
    });

    test('clicking the timeline seeks to the selected time', async ({ page, app }) => {
      await page.locator('immich-time-range').getByRole('slider').click();
      await expect.poll(() => app.viewer.video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeCloseTo(5, 1);
    });

    test('clicking the volume slider sets the volume', async ({ page, app }) => {
      await page.locator('media-mute-button').hover();
      await page.locator('media-volume-range').getByRole('slider').click();
      await expect.poll(() => app.viewer.video.evaluate((el: HTMLVideoElement) => el.volume)).toBeCloseTo(0.5, 1);
    });

    test('double-clicking fast forward seeks without zooming the video', async ({ page, app }) => {
      const width = async () => (await app.viewer.video.boundingBox())!.width;
      const initialWidth = await width();
      await page.getByRole('button', { name: 'Seek forward 10 seconds' }).dblclick();
      await expect(app.viewer.video).toHaveJSProperty('currentTime', 10);
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(await width()).toBe(initialWidth);

      await app.viewer.video.dblclick();
      await expect.poll(width).toBeGreaterThan(initialWidth);
    });
  });

  test('space pauses and resumes the video', async ({ page, data, app }) => {
    const video = factory.asset({ type: AssetTypeEnum.Video, duration: 10_000 });
    data.addAssets(video);
    await page.goto(Route.viewAsset({ id: video.id }));
    await expect.poll(() => app.viewer.isVideoPaused()).toBe(false);

    await page.keyboard.press(' ');
    await expect.poll(() => app.viewer.isVideoPaused()).toBe(true);

    await page.keyboard.press(' ');
    await expect.poll(() => app.viewer.isVideoPaused()).toBe(false);
  });

  test('plays the encoded video when realtime transcoding is off', async ({ page, data, api, app }) => {
    const video = factory.asset({ type: AssetTypeEnum.Video, duration: 10_000 });
    data.addAssets(video);

    await page.goto(Route.viewAsset({ id: video.id }));

    await expect(app.viewer.video).toHaveAttribute('src', new RegExp(`/assets/${video.id}/video/playback`));
    expect(api.playAssetVideo).toHaveBeenCalledWith({ params: expect.objectContaining({ id: video.id }) });
  });
});
