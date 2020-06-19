 /**
 * /home.html page.
 */
define(['jquery',
    'handlebars',
    'lodash',
    'select2',
    'opflow/controller/home-vendor',
    'opflow/model/home',
    'text!opflow/view/home/admin-link-template.html',
    'text!opflow/view/home/default-link-template.html',
    'text!opflow/view/home/tray-rationalization-dashboard.html'],
    function (
        $,
        hbr,
        lodash,
        select2,
        partialVendor,
        home,
        adminLinkTemplate,
        defaultLinkTemplate,
        dashboardTemplate
        ) {

        var compiledAdmin = hbr.compile(adminLinkTemplate);
        var compiledDefault = hbr.compile(defaultLinkTemplate);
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
            $('#link-pnl').on('click', '.view-toggle', toggleDefaultView);

            // vendor has special view
            if (OpFlow.AuthorizedUser.UserSettings == 'S') {
                // vendor partial controller
                $('.rationalization-view').hide();
            } else {
                if (OpFlow.AuthorizedUser.IsAdmin) {
                    $('#link-pnl').html(compiledAdmin());
                } else {
                    $('#link-pnl').html(compiledDefault());
                }
            }

            home.getDashboard(function (data) {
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

        var toggleDefaultView = function () {
            var mode = $(this).data('type');

            home.updateUserSettings(mode, function (data) {
                OpFlow.AuthorizedUser.UserSettings = mode;
                localStorage.current_user = JSON.stringify(OpFlow.AuthorizedUser);

                window.location.reload();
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