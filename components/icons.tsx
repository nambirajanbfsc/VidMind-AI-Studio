import React from 'react';

export const IconBase: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    {props.children}
  </svg>
);

export const SparklesIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L1.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.25 12L17 14.188l-1.25.75L17 15.812 18.25 18l1.25-2.188L20.75 15l-1.25-.75L18.25 12z" /></IconBase>
);

export const DocumentTextIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></IconBase>
);

export const FilmIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3.75V15M8.25 12H12m0 0h3.75M12 12v3.75M3 6l3 6h12l3-6H3zM6 6V3h12v3H6z" /></IconBase>
);

export const PhotoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></IconBase>
);

export const PlayCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113A.375.375 0 019.75 15.113V8.887c0-.286.307-.466.557-.332l5.603 3.112z" /></IconBase>
);

export const DocumentArrowUpIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 8.25H7.5a2.25 2.25 0 00-2.25 2.25v9a2.25 2.25 0 002.25 2.25h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25H15M9 12l3 3m0 0l3-3m-3 3V2.25" /></IconBase>
);

export const HomeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a.75.75 0 011.06 0l8.954 8.955M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" /></IconBase>
);

export const PlusCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></IconBase>
);

export const UserCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" /></IconBase>
);

export const BellIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></IconBase>
);

export const ArrowUpCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15 11.25l-3-3m0 0l-3 3m3-3v7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></IconBase>
);

export const TrashIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c1.148 0 2.267.095 3.336.274m-4.788.077A48.273 48.273 0 016.173 5.37m0 0V5.111A2.25 2.25 0 018.423 2.86c1.138 0 2.15.228 3.067.702a4.502 4.502 0 012.032.702c.917-.474 1.93-.702 3.067-.702a2.25 2.25 0 012.25 2.25v.247m-5.024-.229c.42.15.814.33 1.173.537m-1.173-.537c-.42-.15-.814-.33-1.173-.537m0 0c.264-.17.54-.316.828-.438m0 0c.348-.15.715-.25 1.096-.285m-1.096.285c-.38.034-.747.135-1.096.285m0 0c-.288.122-.564.268-.828.438m-3.336.274A48.062 48.062 0 006.173 5.37m0 0c.046.108.096.212.148.315m0 0c.088.172.188.334.296.486M6.173 5.37l-.01.013L4.77 5.79" /></IconBase>
);

export const PencilIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.781a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></IconBase>
);

export const ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></IconBase>
);

export const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></IconBase>
);

export const SpeakerWaveIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" /></IconBase>
);

export const ChatBubbleBottomCenterTextIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25S16.97 3.75 12 3.75 3 7.006 3 11.55c0 2.58.94 4.882 2.508 6.572L3.75 21.75l3.236-1.942A9.008 9.008 0 0012 20.25zM10.5 9h3M10.5 12h3M10.5 15h3" /></IconBase>
);

export const ArrowDownTrayIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></IconBase>
);

export const ShareIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.195.025.39.044.588.05H11.25m-.588-.05c.198-.006.396-.018.594-.032m0 0a2.25 2.25 0 100 2.214m0-2.214c.208.014.416.03.625.046m0 0a2.25 2.25 0 100 2.14m0-2.14c.203.01.406.024.61.036M11.25 15.75c-.208-.014-.416-.03-.625-.046m0 0a2.25 2.25 0 100-2.14m0 2.14c-.203-.01-.406-.024-.61-.036M11.25 13.5c.195-.025.39-.044.588-.05M5.25 11.25c.198.006.396.018.594.032m0 0a2.25 2.25 0 100-2.214m0 2.214c-.208-.014-.416-.03-.625-.046m-.625.046a2.25 2.25 0 100-2.14m0 2.14c-.203.01-.406-.024-.61.036M16.5 11.25c.208.014.416.03.625.046m0 0a2.25 2.25 0 100-2.14m0 2.14c.203.01.406-.024.61.036" /></IconBase>
);

export const XMarkIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></IconBase>
);

export const DocumentDuplicateIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5-.124m7.5 10.375V12.375a2.25 2.25 0 00-2.25-2.25H10.5V17.25h5.25zm-3.75-3.75h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V12zm2.25-2.25h.008v.008h-.008V9.75zM15 9.75V7.5A2.25 2.25 0 0012.75 5.25H5.25A2.25 2.25 0 003 7.5v9.75A2.25 2.25 0 005.25 19.5H12.75A2.25 2.25 0 0015 17.25V15" /></IconBase>
);

export const MusicalNoteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.002 1.732L11.25 21a2.25 2.25 0 01-2.25 0L7.5 17.25V6.75a2.25 2.25 0 012.25-2.25h1.5M12 15V9" /></IconBase>
);

export const MicrophoneIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15a3 3 0 01-3-3V4.5a3 3 0 016 0v7.5a3 3 0 01-3 3z" /></IconBase>
);

export const PaintBrushIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.47 2.118L2.25 18.51a2.25 2.25 0 012.25-2.25h1.148a3 3 0 002.386-1.128L13.5 9.252m0 0L19.252 3.5m-5.752 5.752l-1.33 4.891A2.25 2.25 0 006.38 18h1.42a2.25 2.25 0 002.134-1.708l.286-1.061m1.523-5.341L13.5 9.252m0 0L15.247 7.5M13.5 9.252l-2.476-.732" /></IconBase>
);

export const QueueListIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" /></IconBase>
);

export const ArrowPathIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></IconBase>
);

export const Cog8ToothIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93s.844.273 1.25.273h.093c.636 0 1.198-.45 1.25-.908l.072-.702c.04-.402.368-.702.75-.702h.113c.484 0 .887.311.968.745l.048.282c.036.208.19.389.396.452.206.063.435.05.629-.033l.28-.126c.4-.179.882-.122 1.207.15L20.82 5.977c.326.278.435.754.26 1.135l-.127.28c-.086.192-.103.407-.053.612.05.204.188.378.372.479l.272.142c.435.228.636.746.527 1.211l-.032.133c-.04.162-.128.303-.25.412l-.168.148c-.19.167-.312.411-.312.668 0 .257.122.502.312.668l.168.148c.122.109.21.25.25.412l.032.133c.11.465-.092.983-.527 1.211l-.272.142c-.184.102-.322.275-.372.479-.05.205.033.42.053.612l.127.28c.175.381.066.857-.26 1.135l-.826.702c-.326.278-.808.335-1.207.15l-.28-.126c-.194-.082-.423-.095-.629-.033-.206.063-.359.244-.396.452l-.048.282c-.08.434-.484.745-.968.745H15c-.382 0-.71-.299-.75-.701l-.072-.702c-.052-.458-.614-.908-1.25-.908h-.093c-.406 0-.78.098-1.15.273-.396.166-.71.506-.78.93l-.149.894c-.09.542-.56.94-1.11-.94h-1.093c-.55 0-1.02-.398-1.11-.94l-.149-.894c-.07-.424-.384-.764-.78-.93s-.844-.273-1.25-.273h-.093c-.636 0-1.198.45-1.25-.908l-.072-.702c-.04-.402-.368-.702-.75-.702H6.048c-.484 0-.887.311-.968.745l.048.282c.036.208.19.389.396.452.206.063.435.05.629-.033l.28-.126c.4-.179.882-.122 1.207.15L3.18 18.023c-.326.278-.435.754-.26 1.135l.127.28c.086.192.103.407.053.612-.05.204-.188.378-.372.479l-.272.142c-.435.228-.636.746-.527 1.211l.032.133c.04.162-.128.303-.25.412l.168.148c.19.167.312.411.312.668 0 .257.122.502.312.668l-.168.148c-.122.109-.21.25-.25.412l-.032-.133C.926 19.965 1.128 19.447 1.562 19.22l.272-.142c.184.102.322.275.372.479.05-.205-.033-.42-.053-.612l-.127-.28C1.857 17.319 1.966 16.843 2.23 16.565l.826-.702c.326.278.808.335 1.207.15l.28.126c.194.082.423.095.629-.033.206.063.359.244.396.452l.048-.282c.08-.434.484.745-.968.745H9c.382 0 .71.299.75.701l.072.702c.052.458.614.908 1.25.908h.093c.406 0 .78-.098 1.15.273.396.166.71.506.78.93l.149.894c-.09.542-.56.94-1.11-.94h-1.093c-.55 0-1.02-.398-1.11-.94l-.149-.894c-.07-.424-.384-.764-.78-.93s-.844-.273-1.25-.273h-.093c-.636 0-1.198.45-1.25-.908l-.072-.702c-.04-.402-.368-.702-.75-.702H6.048c-.484 0-.887.311-.968.745l-.048.282c-.036.208-.19.389-.396.452-.206-.063-.435-.05-.629.033l-.28.126c-.4.179-.882-.122-1.207-.15L3.18 5.977c.326-.278.435-.754.26-1.135l-.127-.28c-.086-.192-.103.407-.053.612.05-.204.188.378.372.479l.272-.142c.435.228.636.746.527 1.211l.032-.133c.04-.162.128-.303.25-.412l.168-.148c.19-.167.312.411.312.668 0-.257.122-.502.312-.668l.168-.148c.122-.109-.21-.25-.25-.412l.032-.133C.926 4.035 1.128 4.553 1.562 4.78l.272.142c.184.102.322.275.372.479.05.205-.033.42-.053-.612l-.127-.28C1.857 6.681 1.966 7.157 2.23 7.435l.826.702c.326.278.808.335 1.207.15l.28-.126c.194-.082.423-.095.629-.033.206.063.359.244.396.452l.048.282c.08.434.484.745.968.745H9c.382 0 .71-.299.75-.701l.072-.702c.052-.458.614-.908 1.25-.908h.093c.406 0 .78-.098 1.15.273.396-.166.71.506.78.93l.149-.894zM12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z" />
</IconBase>
);


export const TagIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" /><path strokeLinecap="round" strokeLinejoin="round" d="M6 9h.008v.008H6V9z" /></IconBase>
);

export const ClipboardDocumentListIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-.668-.287-1.265-.779-1.684L16.5 3.23a2.25 2.25 0 00-1.03-.585H9.75a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 009.75 21H12M9 12a2.25 2.25 0 00-2.25 2.25v4.5A2.25 2.25 0 009 21h3.75M14.25 6.75A2.25 2.25 0 0012 9v1.5h3V9A2.25 2.25 0 0012.75 6.75L14.25 6.75z" /></IconBase>
);

export const ChatBubbleLeftRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3.696-3.091a10.453 10.453 0 00-1.002-.534c-.608-.192-1.278-.324-1.978-.381M3.75 8.511c.884-.284 1.5-1.128 1.5-2.097V4.286c0-1.136.847-2.1 1.98-2.193.34-.027.68-.052 1.02-.072V.94L11.25 4.03l.001.001.001.001a10.453 10.453 0 001.002.534c.608.192 1.278.324 1.978.381M15 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM17.25 12.75a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4.5 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM6.75 12.75a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z" /></IconBase>
);

export const LightBulbIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a3 3 0 00-3-3H6a3 3 0 00-3 3v2.25M12 12.75V18m0 0A6 6 0 0018 12.75H6A6 6 0 0012 18zm0 0h.008v.008H12v-.008zM12 3.75A3 3 0 0115 6.75h0a3 3 0 01-3 3h0a3 3 0 01-3-3h0A3 3 0 0112 3.75z" /></IconBase>
);

export const CommandLineIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m3 0H15M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></IconBase>
);

export const CodeBracketIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5 0l-4.5 16.5" /></IconBase>
);

export const UsersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.243-3.057a7.5 7.5 0 00-.243-.243M15 11.25a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75c-1.332 0-2.593.56-3.518 1.482A9.06 9.06 0 009 17.625c-1.332 0-2.593-.56-3.518-1.482A9.06 9.06 0 002.25 15.75M12 12.75a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" /></IconBase>
);


// New Social Media Icons
export const YouTubeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12.01,4.78A6.86,6.86,0,0,0,5.15,11.64v.72a6.86,6.86,0,0,0,6.86,6.86h.0M12,4a8,8,0,0,0-8,7.86v.28A8,8,0,0,0,12,20a8,8,0,0,0,8-7.86V11.86A8,8,0,0,0,12,4Zm4.58,8.23L10.5,15.34a.5.5,0,0,1-.75-.43V9.09a.5.5,0,0,1,.75-.43l6.08,3.11A.5.5,0,0,1,16.58,12.23Z" />
  </svg>
);

export const XIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const InstagramIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919C8.416 2.175 8.796 2.163 12 2.163m0-1.623C8.724.54 8.293.552 7.027.61c-3.535.163-5.803 2.053-6.044 5.76C.926 7.647.915 8.164.915 12c0 3.836.01 4.353.067 5.626.241 3.708 2.508 5.6 6.044 5.763 1.267.058 1.698.068 4.974.068s3.706-.01 4.973-.068c3.535-.163 5.803-2.053 6.044-5.763.058-1.266.068-1.79.068-5.626s-.01-4.353-.068-5.626C23.085 2.663 20.817.773 17.282.61c-1.267-.058-1.698-.068-4.974-.068C12.012.54 12 .54 12 .54h-.012z" />
    <path d="M12 6.865A5.135 5.135 0 1017.135 12 5.136 5.136 0 0012 6.865zm0 8.769A3.635 3.635 0 1115.635 12 3.639 3.639 0 0112 15.634z" />
    <ellipse cx="17.404" cy="6.596" rx="1.218" ry="1.212" />
  </svg>
);

export const FacebookIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
  </svg>
);

export const BloggerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M20.57,10.05c0-1.78-1.09-3.29-2.73-3.29H6.16c-1.64,0-2.73,1.51-2.73,3.29V14c0,1.77,1.09,3.29,2.73,3.29h11.68c1.64,0,2.73-1.52,2.73-3.29ZM6.7,11.53H9.49v1H6.7Zm7.61,0h2.79v1H14.31Zm-2.67-1.8H9.86v-1h1.78Zm2.67,0h1.78v-1H14.31Z" />
    <path d="M3,3V21H21V3ZM19.16,15.69c0,2.69-1.84,4.9-4.14,4.9H9a4.2,4.2,0,0,1-4.14-4.9V8.31A4.2,4.2,0,0,1,9,3.41h6A4.2,4.2,0,0,1,19.16,8.31Z" />
  </svg>
);

// New icons for added tools
export const MagnifyingGlassIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></IconBase>
);

export const DocumentChartBarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6A2.25 2.25 0 0112.75 3.75h3A2.25 2.25 0 0118 6v1M18 21a2.25 2.25 0 002.25-2.25V9.75A2.25 2.25 0 0018 7.5h-3A2.25 2.25 0 0012.75 9.75v9A2.25 2.25 0 0015 21h3m-6-2.25h.008v.008H9.75v-.008zm0-4.5h.008v.008H9.75v-.008zM9.75 6.75h.008v.008H9.75V6.75zM6 6A2.25 2.25 0 018.25 3.75h.056a2.25 2.25 0 012.25 2.25M6 18.75h3.75l.432-.864a4.5 4.5 0 10-5.328-5.328L3.75 15V18.75zM3 3h3.75v3.75H3V3z" /></IconBase>
);

export const ChatBubbleOvalLeftEllipsisIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></IconBase>
);

export const PaperAirplaneIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.768 59.768 0 0 1 21.485 12 59.77 59.77 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" /></IconBase>
);

export const VideoCameraIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9A2.25 2.25 0 0013.5 5.25h-9A2.25 2.25 0 002.25 7.5v9A2.25 2.25 0 004.5 18.75z" />
  </IconBase>
);

export const CheckIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </IconBase>
);

export const StarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
    />
  </IconBase>
);

export const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </IconBase>
);

export const Square2StackIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <IconBase {...props}>
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.5 8.25V6a2.25 2.25 0 00-2.25-2.25H6A2.25 2.25 0 003.75 6v8.25A2.25 2.25 0 006 16.5h2.25m8.25-8.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-7.5A2.25 2.25 0 018.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 00-2.25 2.25v6"
    />
  </IconBase>
);
