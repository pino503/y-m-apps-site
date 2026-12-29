"""After npm run build, run python -B tests/harbor_archive.py [--edge]."""
import sys
from playwright.sync_api import sync_playwright
from netafuri_browser import preview


def check_book(browser, url, old, current, width):
    page = browser.new_page(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.goto(url)
    page.evaluate("""([old,current]) => {
        if (old) localStorage.setItem('ym-port-stamps-v3', JSON.stringify(old))
        if (current) localStorage.setItem('ym-port-stamps-v4', JSON.stringify(current))
    }""", [old, current])
    page.reload()
    page.wait_for_selector("#file-title:not(:empty)")
    page.click("#passport")
    assert page.is_visible("#postcard") == (len(old) == 4)
    assert page.locator("#stamps .seal").count() == 5
    page.click('[data-place="3"]')
    page.click("#go-right")
    assert page.locator(".visiting").get_attribute("data-shop") == "4"
    page.click("#go-right")
    assert page.is_visible("#pier")
    page.click("#left")
    page.click("#a")
    assert page.url.endswith("#ura")
    count = len(set(old + current) | {4})
    assert page.inner_text("#passport b") == f"{count}/5"
    assert page.get_attribute('[data-place="4"]', "data-earned") == "true"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    links = page.locator(".reports a").evaluate_all("links=>links.map(link=>link.href)")
    assert len(links) >= 3
    for link in links:
        assert page.locator("#read-file").get_attribute("href") == link
        page.click("#file-next")
    assert page.locator("#read-file").get_attribute("href") == links[0]
    page.reload()
    page.wait_for_selector("#file-title:not(:empty)")
    assert page.inner_text("#passport b") == f"{count}/5"
    page.click("#ura-status")
    assert page.is_visible("#postcard") == (count == 5)
    page.click("#shut")
    page.click("#ura-return")
    assert page.locator(".visiting").get_attribute("data-shop") == "4"
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with preview() as url, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge" if "--edge" in sys.argv else None)
        check_book(browser, url, [], [], 1366)
        check_book(browser, url, [0, 1, 2], [], 390)
        check_book(browser, url, [0, 1, 2, 3], [], 320)
        check_book(browser, url, [], [0, 1, 2, 3], 821)
        browser.close()
        print("Harbor navigation, report links and stamp migration passed")
