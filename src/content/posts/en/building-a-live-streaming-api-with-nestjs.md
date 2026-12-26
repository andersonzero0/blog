---
title: "Building a Live Streaming API with NestJS"
description: "How to structure a live streaming API in NestJS combining RTMP, FFmpeg, and HLS to deliver live video in real time."
pubDate: 2025-07-18
updatedDate: 2026-04-14
tags: ["NestJS", "RTMP", "HLS", "FFmpeg"]
featured: true
translationKey: "live-streaming-api-nestjs"
model3d: "live-streaming-api-nestjs"
model3dCaption: "Sculta · Broadcast Rig"
---

[GitHub - Source code repository](https://github.com/andersonzero0/live-streaming-nestjs)

Hi! I'm Anderson Viana, a Software Developer, and this is my first article. I have a little over 2 years of professional experience, and I'm an enthusiast—especially when it comes to understanding how different kinds of systems work. Streaming platforms like YouTube and Twitch are a great example of that. Driven by that curiosity, I decided to study and build my own live streaming API with NestJS.

In this article, I'll share what I learned about the flows and protocols involved in this kind of system and show how I put it all into practice in code!

## System Flow

![flow](https://dev-to-uploads.s3.amazonaws.com/uploads/articles/b82f46ccjdxbfm1vh2ab.png)

This diagram illustrates the flow of a live streaming API that uses the RTMP and HLS protocols to broadcast live video content from a streamer to a viewer.

### 1. Streamer (User broadcasting live)
The streamer uses broadcasting software, such as OBS Studio, to capture their live video and audio. That software connects to an RTMP server using a `stream_key` associated with the streamer's username. The flow goes like this:

The streamer configures OBS Studio to send the encoded video stream (usually H.264 for video and AAC for audio) to the RTMP server.

### 2. RTMP (Real-Time Messaging Protocol)
The RTMP server receives the video stream sent by the broadcasting software. This protocol is used to transport the live video stream to the server with low latency. After receiving the stream:

RTMP forwards this content to FFmpeg for further processing.

### 3. FFmpeg
FFmpeg is used to convert the RTMP stream into an HLS-compatible format. It performs tasks such as:

Encoding or re-encoding the video into smaller segments.
Creating the `.m3u8` playlist referencing the `.ts` video segments.
This allows the video to be served efficiently to different devices in real time, ensuring the content is broken down into easily consumable chunks.

### 4. Storage
After FFmpeg processes the stream, the generated segments (`.ts` files) and the playlist (`output.m3u8`) are stored in a specific directory, usually named after the streamer's username. These files are served over an HTTP server so they can be accessed through the HLS protocol.

### 5. HLS (HTTP Live Streaming)
The HLS server delivers the `.m3u8` files and `.ts` segments to viewers. It enables continuous video streaming:

When a viewer makes a `GET /stream/{username}` request, the HLS server responds with the corresponding streamer's feed.
The viewer's player downloads the `.m3u8` playlist and then starts requesting and playing the `.ts` segments to watch the live video.

### 6. Viewer (User watching the stream)
The viewer accesses the live broadcast by sending an HTTP request to the server for a specific user's stream `(/stream/{username})`. The viewer's video player processes the received playlist and segments, displaying the live content in real time.

#### Flow Summary

1. The streamer broadcasts video using OBS Studio over RTMP.
2. The RTMP server receives the stream and sends it to FFmpeg.
3. FFmpeg converts the stream into segments and creates an HLS playlist.
4. The HLS server makes the content available to viewers.
5. Viewers access the broadcast over HTTP and watch the live feed.
6. This streaming setup enables efficient real-time live broadcasting by combining RTMP for initial ingest and HLS for final delivery to viewers.

## Let's Get to the Code!

### 1. RTMP Server Setup
```typescript
const config = {
      rtmp: {
        port: 1935,
        chunk_size: 4096,
        gop_cache: true,
        ping: 25,
        ping_timeout: 50,
      },
};

const rtmpServer = new NodeMediaServer(config);
```
Here, you configure an RTMP server using the `NodeMediaServer` package. RTMP is used to push the streamer's feed to the server with low latency, which is essential for live broadcasts. In the `config` object, you define:

- `port`: The port the RTMP server listens on (port 1935, the default for RTMP).
- `chunk_size`: Defines the size of the data chunks.
- `gop_cache`: Caches Groups of Pictures (GOP), allowing more efficient transmission.
- `ping` and `ping_timeout`: Ping interval and timeout to keep the connection alive with the server.

### 2. Stream Conversion with FFmpeg
```typescript
ffmpeg(`rtmp://localhost:1935/live/${streamPath}?sign=${sign}`)
      .addOptions([
        '-c:v libx264',
        '-preset ultrafast',
        '-tune zerolatency',
        '-maxrate 3000k',
        '-bufsize 6000k',
        '-pix_fmt yuv420p',
        '-g 30',
        '-c:a aac',
        '-b:a 160k',
        '-ac 2',
        '-ar 44100',
        '-f hls',
        '-hls_time 1',
        '-hls_flags delete_segments',
        '-hls_list_size 2',
      ])
      .output(`./public/media/${streamPath}/output.m3u8`)
.on('start', () => {
   console.log('FFmpeg started with command');
})
.on('end', async () => {
   console.log('Conversion finished');
});
```
Here, the RTMP stream is processed by FFmpeg and converted to the HLS format, which is well suited for adaptive streaming:

- `-c:v libx264`: Encodes the video in H.264.
- `-preset ultrafast`: Uses the fastest encoding preset (ideal for real-time broadcasts).
- `-tune zerolatency`: Tunes the codec for very low latency.
- `-f hls`: Sets the output format to HLS.
- `-hls_time 1`: Sets the duration of each `.ts` segment to 1 second.
- `-hls_flags delete_segments`: Deletes old segments to save disk space.
- `-hls_list_size 2`: Sets how many segments to keep in the `.m3u8` playlist.

FFmpeg converts the stream into an `.m3u8` playlist and `.ts` segments to be served over HLS.

### 3. HLS Server and Segment Handling

```typescript
const provider = fsProvider;
const CONTENT_TYPE = {
  MANIFEST: 'application/vnd.apple.mpegurl',
  SEGMENT: 'video/MP2T',
  HTML: 'text/html',
};
const rootPath = '/';

export function serverHLS(
  req: Request,
  res: Response,
  next: NextFunction,
  username: string,
  param: string,
) {
  const uri = param || 'output.m3u8';

  const uriRelativeToPath = uri.startsWith(rootPath)
    ? uri.slice(rootPath.length)
    : uri;

  const relativePath = path.normalize(uriRelativeToPath);
  const filePath = path.join(`public/media/${username}`, relativePath);

  req['filePath'] = filePath;
  const extension = path.extname(filePath);

  const ae = req.headers['accept-encoding'] || '';
  req['acceptsCompression'] = ae.includes('gzip');

  provider.exists(req, (err: any, exists: boolean) => {
    if (err) {
      throw new HttpException(
        'Internal Server Error',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    } else if (!exists) {
      throw new HttpException('Not Found', HttpStatus.NOT_FOUND);
    } else {
      switch (extension) {
        case '.m3u8':
          req.headers['req-username'] = username;
          return writeManifest(req, res, next);
        case '.ts':
          return writeSegment(req, res);
        default:
          next();
      }
    }
  });
}
```
This snippet sets up the HLS endpoint. When a viewer makes a request, this function:

1. Receives the request with the streamer's `username`.
2. Identifies the requested file (`output.m3u8` or a `.ts` segment).
3. Checks whether the file exists. If not, returns a `Not Found` error.

If the file is `.m3u8`, it calls `writeManifest`; if it is `.ts`, it calls `writeSegment`.

#### `writeManifest` Function

```typescript
export function writeManifest(req: Request, res: Response, next: NextFunction) {
  provider.getManifestStream(req, (err: any, stream: fs.ReadStream) => {
    if (err) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).end();
      return next();
    }

    res.setHeader('Content-Type', CONTENT_TYPE.MANIFEST);
    res.status(HttpStatus.OK);

    if (req['acceptsCompression']) {
      res.setHeader('Content-Encoding', 'gzip');
      const gzip = zlib.createGzip();
      stream.pipe(gzip).pipe(res);
    } else {
      stream.pipe(res, { end: true });
    }
  });
}
```
`writeManifest` serves the `.m3u8` playlist:

1. Opens the `.m3u8` file using `getManifestStream`.
2. Sets `Content-Type` to `application/vnd.apple.mpegurl`.
3. Checks if the request accepts `gzip` and, if so, compresses the stream to optimize transfer size.

#### `writeSegment` Function

```typescript
export function writeSegment(req: Request, res: Response) {
  provider.getSegmentStream(req, (err: any, stream: fs.ReadStream) => {
    if (err) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).end();
      return;
    }
    res.setHeader('Content-Type', CONTENT_TYPE.SEGMENT);
    res.status(HttpStatus.OK);
    stream.pipe(res);
  });
}
```

`writeSegment` serves the `.ts` segments:

It opens the corresponding `.ts` file, sets `Content-Type` to `video/MP2T`, and pipes the `.ts` stream directly to the viewer so the player can render the live content.

### 4. Route for Live Video Delivery via HLS

```typescript
@Controller('stream')
export class StreamController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':username/*')
  async stream(
    @Req() req: Request,
    @Res() res: Response,
    @Next() next: NextFunction,
    @Param('username') username: string,
    @Param() params: string[],
  ) {
    const user = await this.usersService.findOne(username);

    if (!user) {
      throw new HttpException('Not Found', HttpStatus.NOT_FOUND);
    }

    if (!user.streaming) {
      throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
    }

    serverHLS(req, res, next, username, params[0]);
  }
}
```
The `stream` handler serves requests to deliver live video over HLS:

1. Looks up the user:
> - Uses `findOne` to check if the user exists in the database.

2. Validates the broadcast status:
> - Returns `404 Not Found` if the user does not exist.
> - Returns `403 Forbidden` if the user is not currently streaming.

3. Serves the HLS content:
> - Calls `serverHLS` to deliver the HLS content, using `username` to locate the stream's files and `params[0]` to resolve the specific asset (`.m3u8` playlist or `.ts` segment).
