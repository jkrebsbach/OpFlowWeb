/**
 * /communication-admin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'lodash',
    'datepicker',
    'select2',
    'opflow/model/internal',
    'opflow/model/tray-rationalization',
    'text!opflow/view/opflow-communication/communication-header.html',
    'text!opflow/view/opflow-communication/communication-summary.html',
    'text!opflow/view/opflow-communication/new-communication-modal.html'],
    function ($, hbr, moment, lodash, datepicker, select2, internal, trayRationalization,
        template, listTemplate, modalTemplate) {

        var compiledCommunicationHeader = hbr.compile(template);
        var compiledCommunicationSummary = hbr.compile(listTemplate);
        var compiledCommunicationModal = hbr.compile(modalTemplate);

        var _providers;

        var historySortField = null;
        var historySortDir = null;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            $('#communication-history').on('click', '#new-communication-btn', newCommunication);
            $('#communication-history').on('change', '.summary-filter', loadCommunicationSummary);
            $('#communication-history').on('click', '.sort-arrow', sortCommunicationHistory);
            $('#communication-history').on('change', '.summary-location', loadLocationDetail);
            $('#communication-history').on('click', '.edit-communication-btn', editCommunicationHistory);
            $('#communication-history').on('click', '.save-communication-btn', saveCommunicationComments);

            $('#communication-history-modal').on('change', '#new-communication-location', newCommunicationDetail);
            $('#communication-history-modal').on('click', '.save-history-btn', saveNewCommunication);

            refreshPage();
        };

        var refreshPage = function () {
            internal.getSetup(function (data) {
                _providers = data.Providers;
                $('#communication-history').html(compiledCommunicationHeader(data));
                $('#communication-history .select2').select2({ width: '400px' });

                loadCommunicationSummary();

                var $newLocation = $('#new-communication-location');
                $.each(_providers, function (idx, provider) {
                    $.each(provider.Locations, function (idx, location) {
                        var locationData = new Option(location.LocationName, location.LocationID, false, false);
                        $newLocation.append(locationData);
                    });
                });
            });
        };

        var newCommunicationDetail = function () {
            var $communication = $('#communication-history-modal');
            var locationId = $communication.find('.history-location').val();

            internal.getCommunicationSummary(locationId, function (data) {
                $('#new-communication-pnl').html(compiledCommunicationModal(data));
                $('#new-communication-pnl .select2').select2({ width: '400px' });

                $('#new-communication-pnl').find('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });

                $('.history-sent').val(moment().format('M/D/YYYY'));
            });
        };
        var editCommunicationHistory = function (e) {
            e.preventDefault();

            var $tray = $(this).closest('tr');
            $tray.find('.role-view').hide();
            $tray.find('.role-edit').show();
        };

        var saveCommunicationComments = function (e) {
            e.preventDefault();

            var $message = $(this).closest('tr');
            var historyId = $(this).data('id');
            var locationId = $(this).data('location-id');
            var sentDate = $message.find('.sent-date').val();
            var comments = $message.find('.comments').val();

            internal.updateCommunicationComments(locationId, historyId, sentDate, comments, function (data) {
                loadCommunicationSummary();
            });
        };

        var loadLocationDetail = function () {
            var $communication = $('#communication-history');
            var locationId = $communication.find('.history-location').val();

            internal.getCommunicationSummary(locationId, function (data) {
                data.Providers = _providers;

                $('#communication-history').html(compiledCommunicationHeader(data));
                $('#communication-history .select2').select2({ width: '400px' });

                $('#communication-history').find('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });

                $communication.find('.history-location').val(locationId);

                loadCommunicationSummary();
            });
        };

        var sortCommunicationHistory = function (e) {
            e.preventDefault();

            var $target = $(this);
            historySortField = $target.data('sort-by');
            historySortDir = $target.data('sort-dir');

            loadCommunicationSummary();
        };

        var loadCommunicationSummary = function () {
            var $communication = $('#communication-history');
            var locationId = $communication.find('.history-location').val();
            var phaseId = $communication.find('.history-phase').val();
            var trayVals = $communication.find('.history-tray').val();
            var specialtyIds = $communication.find('.history-specialty').val();
            var senderIds = $communication.find('.history-sender').val();

            $('#communication-history-pnl').html('Loading communication...');

            internal.getCommunicationHistory(locationId, phaseId, trayVals, specialtyIds, senderIds, function (data) {
                if (historySortField != null) {
                    data.Communication = _.orderBy(data.Communication, [historySortField], [historySortDir]);
                }

                $('#communication-history-pnl').html(compiledCommunicationSummary(data));

                $('#communication-history-pnl').find('.datepicker').datetimepicker({
                    format: 'MM/DD/YYYY'
                });
            });            
        };

        var newCommunication = function (e) {
            e.preventDefault();

            $('#communication-history-modal').modal('show');
            $('#communication-history-modal').find('.select2').select2({ width: '400px' });
        };

        var saveNewCommunication = function (e) {
            e.preventDefault();

            var $modal = $('#communication-history-modal');
            var location = $modal.find('.history-location').val();
            var phase = $modal.find('.history-phase').val();
            var activity = $modal.find('.history-activity').val();
            var tray = $modal.find('.history-tray').val();
            var sentDate = $modal.find('.history-sent').val();
            var audience = $modal.find('.history-audience').val();
            var method = $modal.find('.history-method').val();

            if (location == '') {
                alert('Provide location');
                return;
            }
            if (phase == '') {
                alert('Provide phase');
                return;
            }
            if (activity == '') {
                alert('Provide activity');
                return;
            }
            if (tray == '') {
                alert('Provide tray');
                return;
            }
            if (audience == '') {
                alert('Provide audience');
                return;
            }

            $('#communication-history-modal').modal('hide');
            internal.insertCommunicationHistory(location, phase, activity, tray, sentDate, audience, method, function (data) {
                $modal.find('.history-phase').val('');
                $modal.find('.history-activity').val('');
                $modal.find('.history-tray').val('');
                $modal.find('.history-audience').val('');
                $modal.find('.history-method').val('');

                loadCommunicationSummary();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });