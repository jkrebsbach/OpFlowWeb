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

            $('body').on('click', '.download-implementation-btn', downloadImplementation);
            $('#dashboard-list').on('click', '.sort-arrow', sortTrayDashboard);
            $('#dashboard-list').on('click', '.edit-proposal-notes', editProposalNotes);
            $('#proposal-notes-modal').on('click', '#save-notes-btn', saveProposalNotes);
            $('#link-pnl').on('click', '.vendor-redirect', vendorRedirect);

            // vendor has special view
            if (OpFlow.AuthorizedUser.IsVendorRep) {
                $('#please-wait-modal').modal('show');
                home.getVendorPortal(function (data) {
                    $('#please-wait-modal').modal('hide');
                    $('#link-pnl').html(compiledVendor(data));
                });
            } else {
                if (OpFlow.AuthorizedUser.IsAdmin) {
                    $('#link-pnl').html(compiledAdmin());
                } else {
                    $('#link-pnl').html(compiledDefault());
                }

                home.getDashboard(function (data) {
                    _proposals = data.Proposals;

                    $('#dashboard-list').html(compiledDashboardTemplate(data));
                });
            }
            
        };

        var vendorRedirect = function (e) {
            e.preventDefault();

            var url = $(this).data('href');
            var locationId = $(this).closest('.location-links').data('location');
            var locationName = $(this).closest('.location-links').data('name');

            home.updateVendorLocation(locationId, function (data) {
                OpFlow.AuthorizedUser.LocationName = locationName;
                localStorage.current_user = JSON.stringify(OpFlow.AuthorizedUser);

                window.location.href = url;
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

        var editProposalNotes = function (e) {
            e.preventDefault();

            var trayProposalId = $(this).closest('tr').data('proposal-id');
            $('#save-notes-btn').data('proposal-id', trayProposalId);

            $('#please-wait-modal').modal('show');
            home.getProposalNotes(trayProposalId, function (data) {
                $('#please-wait-modal').modal('hide');
                $('#proposal-notes-modal').modal('show');
                $('#proposal-notes').val(data.ProposedTray.Comments);
            });
        };

        var saveProposalNotes = function () {
            $('#proposal-notes-modal').modal('hide');
            var trayProposalId = $(this).data('proposal-id');
            var notes = $('#proposal-notes').val();

            home.updateProposalNotes(trayProposalId, notes, function (data) {
                // no action needed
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