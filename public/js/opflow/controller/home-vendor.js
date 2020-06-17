/**
* /home.html page.
*/
define(['jquery',
    'handlebars',
    'lodash',
    'moment',
    'opflow/model/analytics',
    'opflow/model/cards',
    'opflow/model/home',
    'opflow/model/item',
    'opflow/model/patient-metrics',
    'text!opflow/view/home/vendor-link-template.html',
    'text!opflow/view/home/vendor-modal-template.html',
    'text!opflow/view/home/vendor-profile-template.html',
    'text!opflow/view/home/vendor-surgery-template.html',
    'text!opflow/view/home/profile-supply-template.html',
    'text!opflow/view/home/metric-answer-template.html',
    'text!opflow/view/analytics/report-output-template.html',
    'text!opflow/view/analytics/horizontal-output-template.html'],
    function (
        $,
        hbr,
        lodash,
        moment,
        analytics,
        cards,
        home,
        item,
        patientMetric,
        vendorLinkTemplate,
        vendorModalTemplate,
        vendorProfileTemplate,
        vendorSurgeryTemplate,
        profileSupplyTemplate,
        metricAnswerTemplate,
        reportOutputTemplate,
        horizontalOutputTemplate
    ) {

        var compiledVendor = hbr.compile(vendorLinkTemplate);
        var compiledModalTemplate = hbr.compile(vendorModalTemplate);
        var compiledProfileTemplate = hbr.compile(vendorProfileTemplate);
        var compiledVendorSurgeries = hbr.compile(vendorSurgeryTemplate);
        var compiledProfileSupplies = hbr.compile(profileSupplyTemplate);
        var compiledMetricAnswer = hbr.compile(metricAnswerTemplate);

        var compiledReportOutputTemplate = hbr.compile(reportOutputTemplate);
        var compiledHorizontalOutputTemplate = hbr.compile(horizontalOutputTemplate);

        var _profileData = null;
        var _metrics = null;

        var init = function () {
            $('#link-pnl').on('click', '.vendor-redirect', vendorRedirect);
            $('#link-pnl').on('click', '.vendor-assign', selectSurgeonOpp);
            $('#link-pnl').on('change', '.active-location', locationUpdate);
            $('#link-pnl').on('change', '.hide-toggle', toggleHidden);

            $('#modal-pnl').on('click', '.vendor-redirect', vendorRedirect);
            $('#modal-pnl').on('click', '#save-surgeon-btn', assignSurgeonOpp);

            $('#link-pnl').on('click', '#add-provider-btn', selectNewProvider);
            $('#modal-pnl').on('click', '#create-provider-btn', createVendorProvider);
            $('#link-pnl').on('click', '#add-location-btn', selectNewLocation);
            $('#modal-pnl').on('click', '#create-location-btn', createVendorLocation);

            $('#modal-pnl').on('click', '#card-rename-btn', renameVendorCard);
            $('#modal-pnl').on('click', '#card-replicate-btn', replicateVendorCard);

            $('#modal-pnl').on('click', '#vendor-tray-btn', addCardTray);
            $('#modal-pnl').on('change', '#patient-metric-select', loadPatientMetricAnswers);
            $('#modal-pnl').on('click', '#vendor-metric-btn', saveProfilePatientMetric);

            $('#link-pnl').on('change', '.location-filter', initPage);
            $('#link-pnl').on('change', '.profile-filter', generateProfileList);

            $('#link-pnl').on('click', '.card-count', selectCountSurgery);
            $('#link-pnl').on('click', '.card-export', exportVendorCard);
            $('#link-pnl').on('click', '.supply-count', viewSupplyCount);
            $('#link-pnl').on('click', '.card-rename', showCardRename);
            $('#link-pnl').on('click', '.card-replicate', showCardReplicate);
            $('#link-pnl').on('click', '.card-concordance', showCardConcordanceReport);
            $('#link-pnl').on('click', '.card-rationalization', showCardRationalizationReport);
            $('#link-pnl').on('click', '.card-variance', showCardVarianceReport);
            $('#link-pnl').on('click', '.profile-concordance', showProfileConcordanceReport);
            $('#link-pnl').on('click', '.profile-rationalization', showProfileRationalizationReport);
            $('#link-pnl').on('click', '.profile-variance', showProfileVarianceReport);
            $('#link-pnl').on('click', '.add-card-tray', showAddCardTray);
            $('#link-pnl').on('click', '.add-patient-metric', showAddPatientMetric);
            $('#link-pnl').on('click', '.delete-patient-metric', deletePatientMetric);

            initPage();
        };

        var initPage = function () {
            if (OpFlow.AuthorizedUser.IsVendorRep == null) {
                setTimeout(initPage, 250);
                return;
            }

            var providerId = $('#location-provider-filter').val();

            // vendor has special view
            if (OpFlow.AuthorizedUser.UserSettings == 'S') {
                $('#please-wait-modal').modal('show');
                home.getVendorPortal(function (data) {
                    _profileData = data;

                    if (providerId == null || providerId == '') {
                        data.FilteredLocations = data.Locations;
                    } else {
                        providerId = parseInt(providerId);
                        data.FilteredLocations = _.filter(data.Locations, { ProviderID: providerId });
                    }

                    $('#please-wait-modal').modal('hide');
                    $('#link-pnl').html(compiledVendor(data));
                    $('#modal-pnl').html(compiledModalTemplate(data));

                    $('.select2').select2({ width: '400px' });
                    $('.select2-tag').select2({ width: '400px', tags: true });

                    generateProfileList();

                    $('#location-provider-filter').val(providerId);
                });
            }
        };

        var showCardRename = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');
            var cardName = $(this).data('name');
            var locationId = $(this).closest('.location-links').data('location');

            $('#card-rename-btn').data('id', cardId);
            $('#card-rename-btn').data('location', locationId);
            $('#card-rename-text').val(cardName);
            $('#card-rename-modal').modal('show');
        };

        var renameVendorCard = function (e) {
            var cardId = $('#card-rename-btn').data('id');
            var locationId = $('#card-rename-btn').data('location');
            var cardName = $('#card-rename-text').val();

            $('#card-rename-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            home.renameVendorCard(cardId, locationId, cardName, function (data) {
                $('#please-wait-modal').modal('hide');
                initPage();
            });
        };

        var showCardReplicate = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');
            var cardName = $(this).data('name');
            var locationId = $(this).closest('.location-links').data('location');
            var procedureProfileId = $(this).closest('.read-row').data('profile-id');

            $('#card-replicate-btn').data('id', cardId);
            $('#card-replicate-btn').data('profile-id', procedureProfileId);
            $('#card-replicate-text').val(cardName);

            $('#please-wait-modal').modal('show');
            home.getVendorSurgeons(locationId, function (surgeons) {
                $('#please-wait-modal').modal('hide');
                $('#card-replicate-modal').modal('show');

                $('#card-replicate-button').data('location', locationId);

                var $surgeon = $('#card-replicate-surgeon');
                $surgeon.empty();

                $.each(surgeons, function (idx, surgeon) {
                    $surgeon.append(new Option(
                        surgeon.Title + ' ' + surgeon.LastName + ', ' + surgeon.FirstName, surgeon.UserID, false, false));
                });
            });
        };

        var showCardConcordanceReport = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');

            $('#vendor-report-modal').modal('show');
            $('#vendor-report-pnl').html('Loading report...');
            var instruments = 'U'; // used
            var showMax = true;
            var label = 'DESC'; // item descriptions
            var orderBy = 'instrument_name';

            analytics.trayConcordanceReport(null, null, null, null, null, [cardId],
                instruments, showMax, label, orderBy, function (data) {
                    $('#vendor-report-pnl').html(compiledHorizontalOutputTemplate(data.Images));
            });
        };

        var showCardRationalizationReport = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');

            var minSize = null;
            var order = 'count';
            var fieldCase = true;
            var fieldInstrument = true;
            var fieldUsage = true;
            var fieldTray = true;

            $('#vendor-report-modal').modal('show');
            $('#vendor-report-pnl').html('Loading report...');
            analytics.trayRationalization(null, null, null, null, [cardId], minSize,
                order, fieldCase, fieldInstrument, fieldUsage, fieldTray,  function (data) {
                $('#vendor-report-pnl').html(compiledReportOutputTemplate(data));
            });
        };

        var showCardVarianceReport = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');

            var minSize = null;
            var order = 'count';
            var fieldCase = true;
            var fieldInstrument = true;
            var fieldUsage = true;
            var fieldTray = true;

            $('#vendor-report-modal').modal('show');
            $('#vendor-report-pnl').html('Loading report...');
            analytics.cardVariance(null, null, null, null, [cardId], minSize,
                order, fieldCase, fieldInstrument, fieldUsage, fieldTray, function (data) {
                    $('#vendor-report-pnl').html(compiledReportOutputTemplate(data));
                });
        };

        var showProfileConcordanceReport = function (e) {
            e.preventDefault();

            var procedureProfileId = parseInt($(this).closest('.read-row').data('profile-id'));
            var profile = _.find(_profileData.ProcedureProfiles, { ProcedureProfileID: procedureProfileId });
            var cards = $.map(profile.Cards, function (card, idx) {
                return card.CardID;
            });

            $('#vendor-report-modal').modal('show');
            $('#vendor-report-pnl').html('Loading report...');
            var instruments = 'U'; // used
            var showMax = true;
            var label = 'DESC'; // item descriptions
            var orderBy = 'instrument_name';

            analytics.trayConcordanceReport(null, null, null, null, null, cards,
                instruments, showMax, label, orderBy, function (data) {
                    $('#vendor-report-pnl').html(compiledHorizontalOutputTemplate(data.Images));
                });
        };

        var showProfileRationalizationReport = function (e) {
            e.preventDefault();

            var procedureProfileId = parseInt($(this).closest('.read-row').data('profile-id'));
            var profile = _.find(_profileData.ProcedureProfiles, { ProcedureProfileID: procedureProfileId });
            var cards = $.map(profile.Cards, function (card, idx) {
                return card.CardID;
            });

            var minSize = null;
            var order = 'count';
            var fieldCase = true;
            var fieldInstrument = true;
            var fieldUsage = true;
            var fieldTray = true;

            $('#vendor-report-modal').modal('show');
            $('#vendor-report-pnl').html('Loading report...');
            analytics.trayRationalization(null, null, null, null, cards, minSize,
                order, fieldCase, fieldInstrument, fieldUsage, fieldTray, function (data) {
                    $('#vendor-report-pnl').html(compiledReportOutputTemplate(data));
                });
        };

        var showProfileVarianceReport = function (e) {
            e.preventDefault();

            var procedureProfileId = parseInt($(this).closest('.read-row').data('profile-id'));
            var profile = _.find(_profileData.ProcedureProfiles, { ProcedureProfileID: procedureProfileId });
            var cards = $.map(profile.Cards, function (card, idx) {
                return card.CardID;
            });

            var minSize = null;
            var order = 'count';
            var fieldCase = true;
            var fieldInstrument = true;
            var fieldUsage = true;
            var fieldTray = true;

            $('#vendor-report-modal').modal('show');
            $('#vendor-report-pnl').html('Loading report...');
            analytics.cardVariance(null, null, null, null, cards, minSize,
                order, fieldCase, fieldInstrument, fieldUsage, fieldTray, function (data) {
                    $('#vendor-report-pnl').html(compiledReportOutputTemplate(data));
                });
        };

        var showAddCardTray = function (e) {
            e.preventDefault();

            var type = $(this).data('type');
            var cardId = $(this).data('id');

            $('#vendor-tray-btn').data('id', cardId);

            var $select = $('#card-tray-select');
            $select.empty();

            $('#please-wait-modal').modal('show');
            item.find('TRAY', null, null, function (data) {
                $('#please-wait-modal').modal('hide');
                $('#vendor-tray-modal').modal('show');

                $.each(data, function () {
                    if ((type == 'V' && this.VendorID != null) ||
                        (type == 'I' && this.VendorID == null))
                        $select.append(new Option(this.ItemDescription, this.ItemID));
                });
            });
        };

        var showAddPatientMetric = function (e) {
            e.preventDefault();

            var profileId = $(this).data('id');
            $('#vendor-metric-btn').data('id', profileId);

            $('#patient-metric-pnl').html('Select metric');

            var $select = $('#patient-metric-select');
            $select.empty();

            $select.append(new Option('Choose metric...', ''));

            $('#please-modal').modal('show');
            patientMetric.getMetrics(function (data) {
                $('#please-modal').modal('hide');
                $('#vendor-patient-metric-modal').modal('show');

                _metrics = data;

                $.each(data, function () {
                    $select.append(new Option(this.QuestionText, this.PatientMetricID));
                });
            });
        };

        var deletePatientMetric = function (e) {
            e.preventDefault();

            var proceed = confirm('Remove this metric?');
            if (!proceed)
                return;

            var procedureProfileId = $(this).closest('.read-row').data('profile-id');
            var patientMetricId = $(this).data('id');

            patientMetric.deleteProfilePatientMetric(procedureProfileId, patientMetricId, function (data) {
                initPage();
            });
        };

        var loadPatientMetricAnswers = function (e) {
            e.preventDefault();

            var patientMetricId = $('#patient-metric-select').val();

            if (patientMetricId == '') {
                $('#patient-metric-pnl').html('Select metric');
                return;
            }

            var metric = _.find(_metrics, { PatientMetricID: parseInt(patientMetricId) });
            $('#patient-metric-pnl').html(compiledMetricAnswer(metric));
        };

        var saveProfilePatientMetric = function (e) {
            e.preventDefault();

            var procedureProfileId = $(this).data('id');
            var patientMetricId = $('#patient-metric-select').val();

            if (patientMetricId == '') {
                alert('No metric selected');
                return;
            }

            var answers = new Array();
            $.each($('#patient-metric-pnl .metric-answer'), function (idx, dom) {
                var $answer = $(dom).find('input');
                if ($answer.is(':checked')) {
                    answers.push($answer.data('id'));
                }
            });

            if (answers.length == '') {
                alert('No answers provided for metric');
                return;
            }

            $('#vendor-patient-metric-modal').modal('hide');
            patientMetric.updateProfilePatientMetric(procedureProfileId, patientMetricId, answers, function (data) {
                initPage();
            });
        };

        var addCardTray = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');
            var trayId = $('#card-tray-select').val();

            $('#vendor-tray-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            cards.addCardItem(cardId, trayId, 1, null, function (data) {
                $('#please-wait-modal').modal('hide');

                initPage();
            });
        }

        var replicateVendorCard = function (e) {
            var cardId = $('#card-replicate-btn').data('id');
            var locationId = $('#card-replicate-btn').data('location');
            var procedureProfileId = $('#card-replicate-btn').data('profile-id');
            var cardName = $('#card-replicate-text').val();
            var surgeonId = $('#card-replicate-surgeon').val();

            $('#card-replicate-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            home.replicateVendorCard(cardId, locationId, cardName, surgeonId, procedureProfileId, function (data) {
                $('#please-wait-modal').modal('hide');
                initPage();
            });
        };

        var generateProfileList = function (e) {
            var profileId = $('#profile-profile-filter').val();
            var surgeonId = $('#profile-surgeon-filter').val();

            if (profileId == null) profileId = '';
            if (surgeonId == null) surgeonId = '';
            if (profileId != '') profileId = parseInt(profileId);
            if (surgeonId != '') surgeonId = parseInt(surgeonId);

            var filterProfiles = new Array();
            $.each(_profileData.ProcedureProfiles, function (idx, profile) {
                profile.FilteredCards = new Array();
                $.each(profile.Cards, function (cardIdx, card) {
                    if (surgeonId == '' || card.OwnerUserID == surgeonId) {
                        profile.FilteredCards.push(card);
                    }
                });

                // Don't include if no cards
                if (profile.FilteredCards.length == 0)
                    return;

                if (profileId == '' || profile.ProcedureProfileID == profileId) {
                    filterProfiles.push(profile);
                }

            });

            var context = _profileData;
            context.FilteredProcedureProfiles = filterProfiles;

            $('#vendor-profile-list').html(compiledProfileTemplate(context));
            $('#profile-profile-filter').val(profileId);
            $('#profile-surgeon-filter').val(surgeonId);
        };

        var selectCountSurgery = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');
            var locationId = $(this).closest('.location-links').data('location');
            $('#vendor-surgery-modal').modal('show');
            home.getSurgeries(cardId, locationId, function (data) {
                $('#vendor-surgery-pnl').html(compiledVendorSurgeries(data));
                $('#vendor-surgery-modal .location-links').data('location', locationId);
            });
        };

        var exportVendorCard = function (e) {
            e.preventDefault();

            var cardId = $(this).data('id');
            var locationId = $(this).closest('.location-links').data('location');
            $('#please-wait-modal').modal('show');
            home.getVendorCardExport(cardId, locationId, function (data) {
                $('#please-wait-modal').modal('hide');

                var filename = 'CardExport.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var viewSupplyCount = function (e) {
            e.preventDefault();

            $('#profile-supply-pnl').html('Loading supplies...');

            var procedureProfileId = $(this).data('id');
            $('#profile-supply-modal').modal('show');
            home.getProfileVendorSupply(procedureProfileId, function (data) {
                $('#profile-supply-pnl').html(compiledProfileSupplies(data));
            });
        };

        var vendorRedirect = function (e) {
            e.preventDefault();

            var url = $(this).data('href');
            var locationId = $(this).closest('.location-links').data('location');

            if (locationId == 0) {
                alert('No location not configured for system - Please provide location for this system');
                return;
            }

            var dateParam = $(this).data('date');
            if (dateParam == 'today') {
                var today = moment().format('MM-DD-YYYY');
                url += 'startDate=' + today + '&endDate=' + today + '&'
            }
            if (dateParam == 'week') {
                var startDate = moment().startOf('week').format('MM-DD-YYYY');
                var endDate = moment().endOf('week').format('MM-DD-YYYY');
                url += 'startDate=' + startDate + '&endDate=' + endDate + '&'
            }
            if (dateParam == 'nextWeek') {
                var startDate = moment().startOf('week').add(7, 'd').format('MM-DD-YYYY');
                var endDate = moment().endOf('week').add(7, 'd').format('MM-DD-YYYY');
                url += 'startDate=' + startDate + '&endDate=' + endDate + '&'
            }

            home.updateVendorLocation(locationId, function (data) {
                OpFlow.AuthorizedUser.LocationName = data.LocationName;
                localStorage.current_user = JSON.stringify(OpFlow.AuthorizedUser);

                window.location.href = url;
            });
        };

        var toggleHidden = function (e) {
            var $checkbox = $(this);
            var checked = $checkbox.is(':checked');
            var target = $checkbox.data('target');
            var $label = (target == 'L' ? $('.location-label') : $('.procedure-label'));
            var $content = (target == 'L' ? $('.location-content') : $('.procedure-content'));

            if (checked) {
                $content.hide();
                $label.css('visibility',' hidden');
            }
            else {
                $content.show();
                $label.css('visibility', ' visible');
            }
        };

        var locationUpdate = function (e) {
            e.preventDefault();

            // prevent unchecking
            if (!this.checked) {
                this.checked = true;
                return;
            }
            
            var locationId = $(this).closest('.location-links').data('location');

            if (locationId == 0) {
                alert('No location not configured for system - Please provide location for this system');
                return;
            }

            home.updateVendorLocation(locationId, function (data) {
                OpFlow.AuthorizedUser.LocationName = data.LocationName;
                localStorage.current_user = JSON.stringify(OpFlow.AuthorizedUser);

                window.location.reload();
            });
        };

        var selectNewProvider = function (e) {
            e.preventDefault();

            $('#vendor-provider-modal').modal('show');
        };

        var createVendorProvider = function (e) {
            e.preventDefault();

            var provider = $('#vendor-provider').val();

            if (provider == '' || location == '') {
                alert('Please provide new system name');
                return;
            }

            $('#vendor-provider-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            home.createVendorProvider(provider, function (data) {
                $('#please-wait-modal').modal('hide');

                initPage();
            });
        };

        var selectNewLocation = function (e) {
            e.preventDefault();

            $('#vendor-location-modal').modal('show');
        };

        var createVendorLocation = function (e) {
            e.preventDefault();

            var providerId = $('#vendor-provider-select').val();
            var location = $('#vendor-location').val();
            var street = $('#vendor-location-street').val();
            var city = $('#vendor-location-city').val();
            var state = $('#vendor-location-state').val();
            var zip = $('#vendor-location-zip').val();

            if (providerId == '' || location == '') {
                alert('Please provide system and new location name');
                return;
            }

            $('#vendor-location-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            home.createVendorLocation(providerId, location, street, city, state, zip, function (data) {
                $('#please-wait-modal').modal('hide');

                initPage();
            });
        };

        var selectSurgeonOpp = function (e) {
            e.preventDefault();

            $('#vendor-opp-modal').modal('show');
        };

        var assignSurgeonOpp = function (e) {
            e.preventDefault();

            var profileId = $('#select-opp-profile').val();
            var surgeonId = $('#select-opp-surgeon').val();

            if (profileId == '' || surgeonId == null || surgeonId.length == 0) {
                alert('Please select profile and surgeon');
                return;
            }

            $('#select-opp-profile').val('').trigger('change');
            $('#select-opp-surgeon').val(null).trigger('change');

            $('#vendor-opp-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            home.assignSurgeonOpp(profileId, surgeonId, function (data) {
                $('#please-wait-modal').modal('hide');
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });