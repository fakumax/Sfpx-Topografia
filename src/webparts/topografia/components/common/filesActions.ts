export function openFileInNewTab(serverRelativeUrl: string, origin: string = window.location.origin) {
    if (serverRelativeUrl) {
        window.open(origin + serverRelativeUrl, "_blank");
    }
}

export function downloadFile(item: any, origin: string) {
    let url: string | undefined;
    let revokeBlob = false;
    if (item.file) {
        url = URL.createObjectURL(item.file);
        revokeBlob = true;
    } else if (item.ServerRelativeUrl) {
        url = origin + item.ServerRelativeUrl;
    }
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = item.name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
        document.body.removeChild(a);
        if (revokeBlob) URL.revokeObjectURL(url!);
    }, 0);
}
