---
title: "Arcade reading sample"
date: 2026-12-19
draft: true
toc: true
tags: [sample]
categories: [Meta]
description: "Bài mẫu nội bộ để duyệt kiểu vùng đọc arcade (spec 007) — không xuất ở production."
---

Đoạn mở đầu có [một liên kết](https://example.com), một liên kết khác về [trang chủ blog](/) và `code inline` để xem gạch chân màu nhấn.
Chữ tiếng Việt có dấu: Nguyễn Văn Ánh viết về hiệu năng, khả năng truy cập và thiết kế.

## Khối code theo ngôn ngữ

### Mã JavaScript với `code` trong tiêu đề

```js
export function greet(name) {
  return `Hello, ${name}!`;
}
```

### Tiêu đề chữ tiếng Việt có dấu: Đường dẫn ngắn

```bash
npm ci && npm run build
```

```diff
- const a = 1;
+ const a = 2;
```

```typescriptreact
export const Button = ({ label }: { label: string }) => <button>{label}</button>;
```

Highlight dòng:

```js/1-2
const one = 1;
const two = 2;
const three = 3;
```

Fence không ngôn ngữ:

```
plain fence without language
second line
```

Fence `text`:

```text
just text, no label expected
```

Khối thụt 4 dấu cách:

    indented block line 1
    indented block line 2

Khối rất dài một dòng (cuộn ngang):

```js
const veryLongLine = 'segment-00' + 'segment-01' + 'segment-02' + 'segment-03' + 'segment-04' + 'segment-05' + 'segment-06' + 'segment-07' + 'segment-08' + 'segment-09' + 'segment-10' + 'segment-11' + 'segment-12' + 'segment-13' + 'segment-14' + 'segment-15' + 'segment-16' + 'segment-17' + 'segment-18' + 'segment-19' + 'segment-20' + 'segment-21' + 'segment-22' + 'segment-23' + 'segment-24' + 'segment-25' + 'segment-26' + 'segment-27' + 'segment-28' + 'segment-29' + 'segment-30' + 'segment-31' + 'segment-32' + 'segment-33' + 'segment-34' + 'segment-35' + 'segment-36' + 'segment-37' + 'segment-38' + 'segment-39';
```

Khối một dòng ngắn:

```sh
ls -la
```

Shortcode highlight:

{{< highlight go "linenos=table" >}}
package main

import "fmt"

func main() {
	fmt.Println("hello")
}
{{< /highlight >}}

Code trong danh sách:

- Bước một:

  ```bash
  echo "step one"
  ```

- Bước hai

Code trong trích dẫn:

> Một trích dẫn có code:
>
> ```js
> console.log("quoted");
> ```

## Trích dẫn

> Đoạn đầu của trích dẫn nhiều đoạn.
>
> Đoạn thứ hai của cùng trích dẫn.
>
> > Trích dẫn lồng bên trong.

Embed mạng xã hội (không được có dấu `>`):

{{< twitter_simple 1085870671291310081 >}}

## Bảng rộng

| Cột 1 | Cột 2 | Cột 3 | Cột 4 | Cột 5 | Cột 6 | Cột 7 | Cột 8 |
|-------|-------|-------|-------|-------|-------|-------|-------|
| alpha-value | beta-value | gamma-value | delta-value | epsilon-value | zeta-value | eta-value | theta-value |
| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |

## Ảnh

Ảnh khối:

![logbook theme](/images/2022/06/logbook.png)

Ảnh bọc link:

[![reader theme](/images/2022/06/reader.png)](https://example.com)

{{< figure src="/images/2022/06/logbook.png" caption="Figure có chú thích" >}}

Ảnh inline giữa câu: biểu tượng ![mini](/images/2022/06/reader.png) nằm trong dòng chữ, không có viền.

## Chú thích

Một câu có chú thích[^1].

[^1]: Nội dung footnote.
