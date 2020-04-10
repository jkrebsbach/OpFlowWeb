 /**
 * /home.html page.
 */
define(['jquery',
    'handlebars',
    'opflow/model/home',
    'text!opflow/view/home/admin-link-template.html',
    'text!opflow/view/home/default-link-template.html',
    'text!opflow/view/home/vendor-link-template.html',
    'text!opflow/view/home/tray-rationalization-dashboard.html'],
    function (
        $,
        hbr,
        home,
        adminLinkTemplate,
        defaultLinkTemplate,
        vendorLinkTemplate,
        dashboardTemplate
        ) {

        var compiledAdmin = hbr.compile(adminLinkTemplate);
        var compiledDefault = hbr.compile(defaultLinkTemplate);
        var compiledVendor = hbr.compile(vendorLinkTemplate);
        var compiledDashboardTemplate = hbr.compile(dashboardTemplate);

        var init = function () {
            initPage();
        };

        var initPage = function() {
            if (OpFlow.AuthorizedUser.IsVendorRep == null) {
                setTimeout(initPage, 250);
                return;
            }

            $('body').on('click', '.download-implementation-btn', downloadImplementation);

            // vendor has special view
            if (OpFlow.AuthorizedUser.IsAdmin) {
                $('#link-pnl').html(compiledAdmin());
            } else if (OpFlow.AuthorizedUser.IsVendorRep) {
                $('#link-pnl').html(compiledVendor());
            } else {
                $('#link-pnl').html(compiledDefault());
            }

            home.getTrayRationalization(function (data) {
                $('#dashboard-list').html(compiledDashboardTemplate(data));
            });
        };

        var downloadImplementation = function (e) {
            var attachmentId = $(this).data('file');
            var filename = $(this).data('filename');

            home.getImplementationAttachment(attachmentId, function (data) {
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };
        
        // Initialize the page.
        init();

        // Public API
        return {};
    });