 /**
 * /home.html page.
 */
define(['jquery',
    'handlebars',
    'lodash',
    'opflow/model/home',
    'text!opflow/view/home/admin-link-template.html',
    'text!opflow/view/home/default-link-template.html',
    'text!opflow/view/home/vendor-link-template.html',
    'text!opflow/view/home/tray-rationalization-dashboard.html'],
    function (
        $,
        hbr,
        lodash,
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

        var _proposals = null;

        var dashboardSortField = null;
        var dashboardSortDir = null;

        var init = function () {
            initPage();
        };

        var initPage = function() {
            if (OpFlow.AuthorizedUser.IsVendorRep == null) {
                setTimeout(initPage, 250);
                return;
            }

            // vendor has special view
            if (OpFlow.AuthorizedUser.IsAdmin) {
                $('#link-pnl').html(compiledAdmin());
            } else if (OpFlow.AuthorizedUser.IsVendorRep) {
                $('#link-pnl').html(compiledVendor());
            } else {
                $('#link-pnl').html(compiledDefault());
            }

            $('body').on('click', '.download-implementation-btn', downloadImplementation);
            $('#dashboard-list').on('click', '.sort-arrow', sortTrayDashboard);

            home.getTrayRationalization(function (data) {
                _proposals = data.Proposals;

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

        var sortTrayDashboard = function (e) {
            e.preventDefault();

            var $target = $(this);
            dashboardSortField = $target.data('sort-by');
            dashboardSortDir = $target.data('sort-dir');

            var context = { Proposals: _proposals };
            context.Proposals = _.orderBy(context.Proposals, [dashboardSortField], [dashboardSortDir]);
        
            $('#dashboard-list').html(compiledDashboardTemplate(context));
        };
        
        // Initialize the page.
        init();

        // Public API
        return {};
    });