# Muskan's site

## Add a blog post

1. Open the `_posts` folder on GitHub and choose **Add file**, then **Create new file**.
2. Name it with the date and a short title: `2027-01-15-my-new-post.md`. Use small letters and hyphens.
3. Copy everything from `_drafts/template.md` into it and write your post.
4. Choose **Commit changes**. The post gets its own page and appears in the Writing list on the home page, usually within a few minutes.

If the title has a colon in it, keep the quotation marks around it. A post with a future date stays hidden until the site is next updated after that date.

## Add a picture

Upload it to the `images` folder first, then use its file name in the post, as the template shows.

## Change or remove a post

Open its file in `_posts` and use the pencil button to edit it, or delete the file to remove the post.

## Let Google find the site

In `_config.yml`, change `noindex: true` to `noindex: false`.

## Updating the CV

Edit `cv draft/Muskan_Irfan_CV.tex`, build it with `tectonic Muskan_Irfan_CV.tex`, then copy the new PDF over `Muskan_Irfan_CV.pdf` in the main folder. The `cv draft` folder itself stays off GitHub.
